
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from pathlib import Path
from uuid import uuid4
from sqlalchemy.orm import Session
from zipfile import ZipFile, BadZipFile
from io import BytesIO

import fitz
from docx import Document

from app.database.connection import get_db
from app.database.models import AcademicDocument, DocumentChunk, User
from app.auth.security import get_current_user
from app.services.chunking import split_text
from app.services.embedding import generate_embeddings
from app.services.storage import upload_file, delete_file

router = APIRouter()

BUCKET_NAME = "campusmind-documents"


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    extension = Path(file.filename or "").suffix.lower()

    if extension not in [".pdf", ".docx"]:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are allowed"
        )

    content = await file.read()

    if not content:
        raise HTTPException(status_code=400, detail="File is empty")

    if len(content) > 20 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="File size must be below 20 MB"
        )

    if extension == ".pdf":
        if not content.startswith(b"%PDF-"):
            raise HTTPException(status_code=400, detail="Invalid PDF file")
    else:
        try:
            with ZipFile(BytesIO(content)) as archive:
                if "word/document.xml" not in archive.namelist():
                    raise HTTPException(
                        status_code=400,
                        detail="Invalid DOCX file"
                    )
        except BadZipFile:
            raise HTTPException(status_code=400, detail="Invalid DOCX file")

    saved_name = f"{uuid4().hex}{extension}"
    storage_path = f"{current_user.id}/{saved_name}"
    storage_uploaded = False

    try:
        if extension == ".pdf":
            with fitz.open(stream=content, filetype="pdf") as pdf:
                extracted_text = "\n".join(
                    page.get_text() for page in pdf
                )
        else:
            doc = Document(BytesIO(content))
            extracted_text = "\n".join(
                paragraph.text for paragraph in doc.paragraphs
            )

        if not extracted_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found in document"
            )

        chunks = split_text(extracted_text)
        embeddings = generate_embeddings(chunks)

        if len(embeddings) != len(chunks):
            raise Exception("Embedding generation failed")

        content_type = (
            "application/pdf"
            if extension == ".pdf"
            else "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        )

        upload_file(storage_path, content, content_type)
        storage_uploaded = True

        document = AcademicDocument(
            user_id=current_user.id,
            filename=file.filename,
            saved_as=storage_path,
            extracted_text=extracted_text
        )

        db.add(document)
        db.flush()

        for index, chunk in enumerate(chunks):
            db.add(
                DocumentChunk(
                    document_id=document.id,
                    chunk_index=index,
                    content=chunk,
                    embedding=embeddings[index]
                )
            )

        db.commit()
        db.refresh(document)

        return {
            "message": "Document uploaded and processed successfully",
            "document_id": document.id,
            "filename": file.filename,
            "saved_as": storage_path,
            "extracted_characters": len(extracted_text),
            "total_chunks": len(chunks),
            "embeddings_generated": len(embeddings)
        }

    except HTTPException:
        db.rollback()
        if storage_uploaded:
            try:
                delete_file(storage_path)
            except Exception:
                pass
        raise

    except Exception as e:
        db.rollback()
        if storage_uploaded:
            try:
                delete_file(storage_path)
            except Exception:
                pass

        raise HTTPException(
            status_code=500,
            detail=f"Document processing failed: {str(e)}"
        )


@router.get("/list")
def get_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    documents = (
        db.query(AcademicDocument)
        .filter(AcademicDocument.user_id == current_user.id)
        .order_by(AcademicDocument.uploaded_at.desc())
        .all()
    )

    return [
        {
            "id": doc.id,
            "filename": doc.filename,
            "uploaded_at": doc.uploaded_at
        }
        for doc in documents
    ]


@router.delete("/delete/{document_id}")
def delete_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    document = (
        db.query(AcademicDocument)
        .filter(
            AcademicDocument.id == document_id,
            AcademicDocument.user_id == current_user.id
        )
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    storage_path = document.saved_as

    try:
        if "/" in storage_path:
            delete_file(storage_path)

        db.delete(document)
        db.commit()

        return {
            "message": "Document deleted successfully",
            "document_id": document_id
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Document deletion failed: {str(e)}"
        )
