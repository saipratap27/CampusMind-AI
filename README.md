# CampusMind AI

### AI-Powered Campus Knowledge Assistant

CampusMind AI is an AI-powered learning platform designed to help students understand academic documents, find information quickly, and improve their learning experience using Artificial Intelligence.

## Features

- Upload academic PDF and DOCX documents.
- Extract and process document text.
- Split documents into smaller text chunks.
- Generate vector embeddings.
- Perform semantic search using AI embeddings.
- Ask questions through an AI-powered chatbot.
- Get answers based on uploaded academic documents.
- Generate AI-powered document summaries.
- Generate study notes automatically.
- Create AI-powered flashcards.
- Track study sessions.
- View dashboard statistics and recent activity.
- View recent chat history.
- Delete uploaded documents.

## Technology Stack

### Frontend

- React.js
- Vite
- Tailwind CSS
- Axios
- React Router DOM
- Lucide React

### Backend

- Python
- FastAPI
- SQLAlchemy

### Database

- PostgreSQL
- pgvector

### AI and Machine Learning

- Ollama
- Qwen 2.5 (0.5B)
- Sentence Transformers
- all-MiniLM-L6-v2

## Project Architecture

CampusMind AI follows a frontend-backend architecture:

1. React frontend provides the user interface.
2. FastAPI handles API requests and backend operations.
3. PostgreSQL stores documents, document chunks, chat history, and study sessions.
4. Sentence Transformers generate vector embeddings.
5. pgvector performs similarity-based semantic search.
6. Ollama runs the local language model to generate AI responses.

## Project Structure

```text
CampusMind-AI/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── documents.py
│   │   │   ├── search.py
│   │   │   ├── chat.py
│   │   │   ├── summary.py
│   │   │   ├── notes.py
│   │   │   ├── flashcards.py
│   │   │   └── study.py
│   │   │
│   │   ├── database/
│   │   │   ├── connection.py
│   │   │   └── models.py
│   │   │
│   │   ├── services/
│   │   │   ├── chunking.py
│   │   │   ├── embedding.py
│   │   │   └── llm.py
│   │   │
│   │   └── main.py
│   │
│   ├── requirements.txt
│   └── venv/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Sidebar.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Documents.jsx
│   │   │   ├── chat.jsx
│   │   │   ├── Summary.jsx
│   │   │   ├── Notes.jsx
│   │   │   ├── Flashcards.jsx
│   │   │   └── StudyTools.jsx
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
├── .env
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following software:

- Python
- Node.js and npm
- PostgreSQL with pgvector
- Ollama

### 1. Clone the Repository

```bash
git clone <your-github-repository-url>
cd CampusMind-AI
```

### 2. Backend Setup

Open a terminal:

```powershell
cd backend

python -m venv venv

venv\Scripts\activate

pip install -r requirements.txt
```

### 3. Database Configuration

Create a PostgreSQL database named:

```text
campusmind
```

Enable the pgvector extension:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

Configure your database connection in the root `.env` file:

```env
DATABASE_URL=postgresql+psycopg://campusmind:YOUR_PASSWORD@localhost:5432/campusmind
```

Replace `YOUR_PASSWORD` with your PostgreSQL password.

### 4. Start the Backend

From the backend directory:

```powershell
uvicorn app.main:app --reload
```

Backend URL:

http://127.0.0.1:8000

API Documentation:

http://127.0.0.1:8000/docs

### 5. Ollama Configuration

Install and start Ollama.

Download the Qwen model:

```powershell
ollama pull qwen2.5:0.5b
```

Ollama API:

http://localhost:11434

### 6. Frontend Setup

Open another terminal:

```powershell
cd frontend

npm install

npm run dev
```

Frontend URL:

http://localhost:5173

## Application Modules

| Module          | Description                                 |
| --------------- | ------------------------------------------- |
| Dashboard       | Displays statistics and recent activity     |
| Documents       | Upload, view, and delete academic documents |
| AI Chatbot      | Ask questions about uploaded documents      |
| Semantic Search | Find relevant document content              |
| Summary         | Generate document summaries                 |
| Notes           | Generate study notes                        |
| Flashcards      | Create flashcards for revision              |
| Study Tools     | Track study sessions and activity           |

## Future Enhancements

- User authentication and authorization.
- Improved AI response accuracy.
- Advanced learning analytics.
- Cloud deployment.
- Enhanced mobile experience.
- Additional AI-powered learning tools.

## Project Information

**Project Name:** CampusMind AI

**Project Type:** AI-Powered Learning Platform

**Domain:** Artificial Intelligence, Machine Learning, Full Stack Development

**Purpose:** To help students interact with academic documents and make studying more efficient through AI-powered tools.

---

## Security Note

- Never upload `.env` files containing passwords or secrets to GitHub.
- Keep database credentials private.
- Add `.env` and virtual environment folders to `.gitignore`.
