
import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import StudySession, User
from app.auth.security import get_current_user

router = APIRouter()
logger = logging.getLogger(__name__)


@router.post("/start")
def start_study_session(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        session = StudySession(user_id=current_user.id)

        db.add(session)
        db.commit()
        db.refresh(session)

        return {
            "message": "Study session started",
            "session_id": session.id
        }

    except Exception:
        db.rollback()
        logger.exception(
            "Study session creation failed for user %s",
            current_user.id
        )

        raise HTTPException(
            status_code=500,
            detail="Could not start study session. Please try again."
        )


@router.get("/count")
def get_study_session_count(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        count = (
            db.query(StudySession)
            .filter(StudySession.user_id == current_user.id)
            .count()
        )

        return {"total_sessions": count}

    except Exception:
        logger.exception(
            "Study session count failed for user %s",
            current_user.id
        )

        raise HTTPException(
            status_code=500,
            detail="Could not retrieve study session count."
        )


@router.get("/history")
def get_study_session_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        sessions = (
            db.query(StudySession)
            .filter(StudySession.user_id == current_user.id)
            .order_by(StudySession.started_at.desc())
            .limit(10)
            .all()
        )

        return [
            {
                "id": session.id,
                "started_at": session.started_at
            }
            for session in sessions
        ]

    except Exception:
        logger.exception(
            "Study session history failed for user %s",
            current_user.id
        )

        raise HTTPException(
            status_code=500,
            detail="Could not retrieve study session history."
        )
