
import json
import ast

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import AcademicDocument
from app.services.llm import generate_answer

router = APIRouter()


@router.post("/generate/{document_id}")
def generate_flashcards(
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
            raise ValueError("No JSON array found in AI response")

        json_text = result[start:end + 1]

        try:
            flashcards = json.loads(json_text)
        except json.JSONDecodeError:
            # Handles Python-style dictionaries with single quotes
            flashcards = ast.literal_eval(json_text)

        if not isinstance(flashcards, list) or not flashcards:
            raise ValueError("Invalid flashcard list")

        for card in flashcards:
            if not isinstance(card, dict):
                raise ValueError("Invalid flashcard format")

            if not isinstance(card.get("question"), str):
                raise ValueError("Invalid flashcard question")

            if not isinstance(card.get("answer"), str):
                raise ValueError("Invalid flashcard answer")

        return {
            "document_id": document.id,
            "filename": document.filename,
            "flashcards": flashcards
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Flashcard generation failed: {str(e)}"
        )
