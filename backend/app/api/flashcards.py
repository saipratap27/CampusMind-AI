
import json
import ast
import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import AcademicDocument, User
from app.auth.security import get_current_user
from app.services.llm import generate_answer

router = APIRouter()
logger = logging.getLogger(__name__)


@router.post("/generate/{document_id}")
def generate_flashcards(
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
Create 10 academic flashcards from this document.

Return ONLY a JSON array.
Use double quotes for all keys and string values.

Example:
[
  {{"question": "What is composting?", "answer": "Biological decomposition of organic waste."}},
  {{"question": "What is recycling?", "answer": "Processing waste into reusable materials."}}
]

Rules:
1. Questions must cover important concepts.
2. Answers must be short and clear.
3. Use only information from the document.
4. Do not include Markdown or explanations outside the JSON array.

DOCUMENT:
{document.extracted_text[:8000]}
"""

    try:
        result = generate_answer(prompt)

        start = result.find("[")
        end = result.rfind("]")

        if start == -1 or end == -1:
            raise ValueError("Invalid AI response")

        json_text = result[start:end + 1]

        try:
            flashcards = json.loads(json_text)
        except json.JSONDecodeError:
            flashcards = ast.literal_eval(json_text)

        if not isinstance(flashcards, list) or not flashcards:
            raise ValueError("Invalid flashcard list")

        validated_cards = []

        for card in flashcards:
            if not isinstance(card, dict):
                raise ValueError("Invalid flashcard format")

            question = card.get("question")
            answer = card.get("answer")

            if not isinstance(question, str) or not question.strip():
                raise ValueError("Invalid question")

            if not isinstance(answer, str) or not answer.strip():
                raise ValueError("Invalid answer")

            validated_cards.append({
                "question": question.strip(),
                "answer": answer.strip()
            })

        return {
            "document_id": document.id,
            "filename": document.filename,
            "flashcards": validated_cards
        }

    except Exception:
        logger.exception(
            "Flashcard generation failed for user %s",
            current_user.id
        )

        raise HTTPException(
            status_code=500,
            detail="Flashcard generation failed. Please try again."
        )
