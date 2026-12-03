
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.documents import router as documents_router
from app.database.connection import init_db
from app.api.search import router as search_router
from app.api.chat import router as chat_router
from app.api.summary import router as summary_router
from app.api.notes import router as notes_router
from app.api.flashcards import router as flashcards_router
from app.api.study import router as study_router
from app.api.auth import router as auth_router

app = FastAPI(
    title="CampusMind AI",
    description="AI-Powered Campus Knowledge Assistant",
    version="1.0.0"
)

@app.on_event("startup")
def startup():
    init_db()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://campus-mind-ai-fawn.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)
app.include_router(
    documents_router,
    prefix="/api/documents",
    tags=["Documents"]
)

app.include_router(
    search_router,
    prefix="/api/search",
    tags=["Semantic Search"]
)

app.include_router(
    chat_router,
    prefix="/api/chat",
    tags=["AI Chatbot"]
)

app.include_router(summary_router, prefix="/api/summary", tags=["AI Summary"])

app.include_router(notes_router, prefix="/api/notes", tags=["AI Notes"])

app.include_router(
    flashcards_router,
    prefix="/api/flashcards",
    tags=["AI Flashcards"]
)

app.include_router(study_router, prefix="/api/study", tags=["Study Sessions"])

app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])


@app.get("/")
def home():
    return {
        "message": "Welcome to CampusMind AI!",
        "status": "Backend is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "project": "CampusMind AI"
    }
