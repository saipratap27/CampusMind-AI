
import logging

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import DocumentChunk, AcademicDocument, User
from app.auth.security import get_current_user
from app.services.embedding import generate_embeddings

router = APIRouter()
logger = logging.getLogger(__name__)


class SearchRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    top_k: int = Field(default=5, ge=1, le=20)


@router.post("/query")
def semantic_search(
    request: SearchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    question = request.question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty"
        )

    try:
        embeddings = generate_embeddings([question])

        if not embeddings:
            raise Exception("Embedding generation failed")

        query_embedding = embeddings[0]

        distance_expr = DocumentChunk.embedding.cosine_distance(
            query_embedding
        ).label("distance")

        results = (
            db.query(
                DocumentChunk,
                AcademicDocument,
                distance_expr
            )
            .join(
                AcademicDocument,
                DocumentChunk.document_id == AcademicDocument.id
            )
            .filter(
                AcademicDocument.user_id == current_user.id
            )
            .order_by(distance_expr)
            .limit(request.top_k)
            .all()
        )

        matches = []

        for chunk, document, distance in results:
            matches.append({
                "document_id": document.id,
                "filename": document.filename,
                "chunk_id": chunk.id,
                "chunk_index": chunk.chunk_index,
                "content": chunk.content,
                "similarity_score": round(
                    max(0.0, min(1.0, 1.0 - float(distance))),
                    4
                )
            })

        return {
            "question": question,
            "total_results": len(matches),
            "results": matches
        }

    except Exception:
        logger.exception(
            "Semantic search failed for user %s",
            current_user.id
        )

        raise HTTPException(
            status_code=500,
            detail="Semantic search failed. Please try again."
        )
