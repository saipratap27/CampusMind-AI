from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from pathlib import Path
from uuid import uuid4
from sqlalchemy.orm import Session

import fitz
from docx import Document

from app.database.connection import get_db
from app.database.models import AcademicDocument, DocumentChunk
from app.services.chunking import split_text
from app.services.embedding import generate_embeddings

router = APIRouter()

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    extension = Path(file.filename or "").suffix.lower()

    if extension not in [".pdf", ".docx"]:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are allowed"
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="File is empty"
        )

    if len(content) > 20 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="File size must be below 20 MB"
        )

    saved_name = f"{uuid4().hex}{extension}"
    file_path = UPLOAD_DIR / saved_name

    file_path.write_bytes(content)

    extracted_text = ""

    try:
        if extension == ".pdf":

            with fitz.open(file_path) as pdf:
                for page in pdf:
                    extracted_text += page.get_text() + "\n"

        else:

            doc = Document(file_path)

            for paragraph in doc.paragraphs:
                extracted_text += paragraph.text + "\n"

    except Exception as e:
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=400,
            detail=f"Could not read document: {str(e)}"
        )

    if not extracted_text.strip():
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=400,
            detail="No readable text found in document"
        )

    chunks = split_text(extracted_text)

    try:
        embeddings = generate_embeddings(chunks)

        document = AcademicDocument(
            filename=file.filename,
            saved_as=saved_name,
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

    except Exception as e:
        db.rollback()
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail=f"Document processing failed: {str(e)}"
        )

    return {
        "message": "Document uploaded and processed successfully",
        "document_id": document.id,
        "filename": file.filename,
        "saved_as": saved_name,
        "extracted_characters": len(extracted_text),
        "total_chunks": len(chunks),
        "embeddings_generated": len(embeddings)
    }


@router.get("/list")
def get_documents(db: Session = Depends(get_db)):
    documents = db.query(AcademicDocument).order_by(
        AcademicDocument.uploaded_at.desc()
    ).all()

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
    db: Session = Depends(get_db)
):
    document = db.query(AcademicDocument).filter(
        AcademicDocument.id == document_id
    ).first()

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    file_path = UPLOAD_DIR / document.saved_as

    try:
        db.delete(document)
        db.commit()

        file_path.unlink(missing_ok=True)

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
