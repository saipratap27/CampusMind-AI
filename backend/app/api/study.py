
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import StudySession

router = APIRouter()


@router.post("/start")
def start_study_session(db: Session = Depends(get_db)):
    session = StudySession()

    db.add(session)
    db.commit()
    db.refresh(session)

    return {
        "message": "Study session started",
        "session_id": session.id
    }


@router.get("/count")
def get_study_session_count(db: Session = Depends(get_db)):
    count = db.query(StudySession).count()

    return {"total_sessions": count}


@router.get("/history")
def get_study_session_history(db: Session = Depends(get_db)):
    sessions = (
        db.query(StudySession)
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
