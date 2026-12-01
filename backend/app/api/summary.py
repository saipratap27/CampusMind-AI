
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
def generate_summary(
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

    except Exception:
        logger.exception(
            "Summary generation failed for user %s",
            current_user.id
        )

        raise HTTPException(
            status_code=500,
            detail="Summary generation failed. Please try again."
        )
