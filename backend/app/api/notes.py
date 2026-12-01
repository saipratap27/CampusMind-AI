
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import logging

from app.database.connection import get_db
from app.database.models import AcademicDocument, User
from app.auth.security import get_current_user
from app.services.llm import generate_answer

router = APIRouter()
logger = logging.getLogger(__name__)


@router.post("/generate/{document_id}")
def generate_notes(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify document ownership
    document = db.query(AcademicDocument).filter(
        AcademicDocument.id == document_id,
        AcademicDocument.user_id == current_user.id
    ).first()

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    if not document.extracted_text.strip():
        raise HTTPException(
            status_code=400,
            detail="Document contains no readable text"
        )

    prompt = f"""
You are CampusMind AI, an academic notes generator.

Create detailed and exam-oriented notes from the following document.

Instructions:
1. Use clear headings and subheadings.
2. Include important definitions.
3. Explain key concepts in simple language.
4. Use bullet points wherever appropriate.
5. Include important examples if available.
6. Highlight important exam points.
7. Do not invent information outside the document.

DOCUMENT:
{document.extracted_text[:12000]}

GENERATED NOTES:
"""

    try:
        notes = generate_answer(prompt)

        return {
            "document_id": document.id,
            "filename": document.filename,
            "notes": notes
        }

    except Exception:
        logger.exception(
            "Notes generation failed for user %s",
            current_user.id
        )

        raise HTTPException(
            status_code=500,
            detail="Notes generation failed. Please try again."
        )
