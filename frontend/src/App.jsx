
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Routes,
  Route,
  Link,
  Navigate,
  Outlet
} from "react-router-dom";

import {
  FileText,
  MessageSquare,
  BookOpen,
  Clock,
  ArrowRight,
  Sparkles,
  RefreshCw,
  Loader2
} from "lucide-react";

import { useAuth } from "./context/AuthContext";

import Sidebar from "./components/Sidebar";
import Documents from "./pages/Documents";
import Chat from "./pages/chat";
import Summary from "./pages/Summary";
import Notes from "./pages/Notes";
import Flashcards from "./pages/Flashcards";
import StudyTools from "./pages/StudyTools";
import Login from "./pages/login";
import Register from "./pages/Register";
import ChangePassword from "./pages/ChangePassword";

const API = "http://127.0.0.1:8000/api";


function ProtectedRoute() {
  const { token } = useAuth();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}


function ProtectedLayout() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <Outlet />
    </div>
  );
}


function Dashboard() {
  const { token } = useAuth();

  const [documentCount, setDocumentCount] = useState(0);
  const [recentDocuments, setRecentDocuments] = useState([]);
  const [questionCount, setQuestionCount] = useState(0);
  const [recentChats, setRecentChats] = useState([]);
  const [studySessionCount, setStudySessionCount] = useState(0);
  const [recentSessions, setRecentSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      const [
        documentsRes,
        questionCountRes,
        chatHistoryRes,
        studyCountRes,
        studyHistoryRes
      ] = await Promise.all([
        axios.get(`${API}/documents/list`, config),
        axios.get(`${API}/chat/count`, config),
        axios.get(`${API}/chat/history`, config),
        axios.get(`${API}/study/count`, config),
        axios.get(`${API}/study/history`, config)
      ]);

      setDocumentCount(documentsRes.data.length);
      setRecentDocuments(documentsRes.data.slice(0, 5));

      setQuestionCount(questionCountRes.data.total_questions);
      setRecentChats(chatHistoryRes.data);

      setStudySessionCount(studyCountRes.data.total_sessions);
      setRecentSessions(studyHistoryRes.data.slice(0, 5));

    } catch (err) {
      setError("Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  const stats = [
    {
      title: "Total Documents",
      value: documentCount,
      icon: FileText,
      color: "bg-blue-100 text-blue-600"
    },
    {
      title: "Questions Asked",
      value: questionCount,
      icon: MessageSquare,
      color: "bg-purple-100 text-purple-600"
    },
    {
      title: "Study Sessions",
      value: studySessionCount,
      icon: BookOpen,
      color: "bg-emerald-100 text-emerald-600"
    }
  ];

  return (
    <main className="flex-1 min-w-0 bg-slate-50 p-4 sm:p-6 lg:p-8">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
            Dashboard
          </h1>

          <p className="text-slate-500 mt-2">
            Welcome to your AI-powered campus learning assistant.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-xl w-fit">
            <Sparkles size={18} />
            <span className="text-sm font-medium">
              CampusMind AI
            </span>
          </div>

          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <RefreshCw size={17} />
            )}
            <span className="text-sm">Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mt-6 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mt-8">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition"
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-slate-500 font-medium">
                    {item.title}
                  </p>

                  <h2 className="text-3xl font-bold text-slate-800 mt-3">
                    {loading ? "..." : item.value}
                  </h2>
                </div>

                <div className={`p-4 rounded-xl ${item.color}`}>
                  <Icon size={25} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm mt-8">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-bold text-slate-800">
            Recent Documents
          </h2>

          <Link to="/documents" className="text-sm text-blue-600 hover:text-blue-800 font-medium">
            View All <ArrowRight size={15} className="inline" />
          </Link>
        </div>

        {loading ? (
          <p className="text-slate-500 text-sm">Loading documents...</p>
        ) : recentDocuments.length === 0 ? (
          <p className="text-slate-500 text-sm">
            No documents uploaded yet.
          </p>
        ) : (
          <div className="space-y-4">
            {recentDocuments.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 border-b border-slate-100 pb-3 last:border-0"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="bg-blue-50 text-blue-600 p-3 rounded-lg shrink-0">
                    <FileText size={20} />
                  </div>

                  <div className="min-w-0">
                    <p className="font-medium text-slate-700 break-words">
                      {doc.filename}
                    </p>

                    <p className="text-xs text-slate-400 mt-1">
                      Uploaded: {new Date(doc.uploaded_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <span className="text-xs text-blue-600">
                  Document #{doc.id}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm mt-6">
        <h2 className="text-lg font-bold text-slate-800 mb-5">
          Recent Chat History
        </h2>

        {loading ? (
          <p className="text-slate-500 text-sm">Loading chat history...</p>
        ) : recentChats.length === 0 ? (
          <p className="text-slate-500 text-sm">
            No chat history available yet.
          </p>
        ) : (
          <div className="space-y-4">
            {recentChats.map((chat) => (
              <div
                key={chat.id}
                className="flex gap-3 border-b border-slate-100 pb-3 last:border-0"
              >
                <div className="bg-purple-50 text-purple-600 p-3 rounded-lg h-fit shrink-0">
                  <MessageSquare size={19} />
                </div>

                <div className="min-w-0">
                  <p className="font-medium text-slate-700 break-words">
                    {chat.question}
                  </p>

                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(chat.asked_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm mt-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-bold text-slate-800">
            Recent Study Activity
          </h2>

          <Link to="/study-tools" className="text-sm text-blue-600 hover:text-blue-800 font-medium">
            View All <ArrowRight size={15} className="inline" />
          </Link>
        </div>

        {loading ? (
          <p className="text-slate-500 text-sm">Loading study activity...</p>
        ) : recentSessions.length === 0 ? (
          <p className="text-slate-500 text-sm">
            No study activity available yet.
          </p>
        ) : (
          <div className="space-y-4">
            {recentSessions.map((session) => (
              <div
                key={session.id}
                className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 border-b border-slate-100 pb-3 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div className="bg-emerald-50 text-emerald-600 p-3 rounded-lg">
                    <Clock size={20} />
                  </div>

                  <p className="font-medium text-slate-700">
                    Study Session #{session.id}
                  </p>
                </div>

                <p className="text-xs text-slate-400">
                  {new Date(session.started_at).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-gradient-to-r from-blue-700 to-indigo-700 p-6 sm:p-8 rounded-2xl mt-8 text-white shadow-md">
        <h2 className="text-xl sm:text-2xl font-bold">
          Learn Smarter with CampusMind AI
        </h2>

        <p className="text-blue-100 mt-3 max-w-2xl leading-7">
          Upload academic documents, ask questions, generate summaries,
          create notes and practice with AI-powered flashcards.
        </p>

        <Link
          to="/documents"
          className="inline-flex items-center bg-white text-blue-700 px-5 py-3 rounded-xl mt-6 font-semibold hover:bg-blue-50 transition"
        >
          Manage Documents
          <ArrowRight size={17} className="ml-2" />
        </Link>
      </div>

    </main>
  );
}


function App() {
  return (
    <Routes>

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<ProtectedLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/summary" element={<Summary />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/flashcards" element={<Flashcards />} />
          <Route path="/study-tools" element={<StudyTools />} />
          <Route path="/change-password" element={<ChangePassword />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  );
}

export default App;
