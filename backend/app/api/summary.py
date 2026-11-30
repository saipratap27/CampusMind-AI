
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import AcademicDocument
from app.services.llm import generate_answer

router = APIRouter()


@router.post("/generate/{document_id}")
def generate_summary(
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

    prompt = f"""
You are CampusMind AI, an academic assistant.

Summarize the following academic document.

Instructions:
1. Explain the main topic.
2. Include important concepts.
3. Use simple language.
4. Organize the summary with headings and bullet points.
5. Do not add information that is not in the document.

DOCUMENT:
{document.extracted_text[:12000]}

SUMMARY:
"""

    try:
        summary = generate_answer(prompt)

        return {
            "document_id": document.id,
            "filename": document.filename,
            "summary": summary
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Summary generation failed: {str(e)}"
        )
