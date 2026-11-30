
import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  BookOpen,
  FileText,
  Brain,
  MessageSquare,
  Clock,
  Play,
  Loader2,
  RefreshCw,
  CalendarDays,
  Sparkles
} from "lucide-react";

const API = "http://127.0.0.1:8000/api";

function StudyTools() {
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [totalSessions, setTotalSessions] = useState(0);
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSessions = async () => {
    try {
      setError("");

      const [historyResponse, countResponse] = await Promise.all([
        axios.get(`${API}/study/history`),
        axios.get(`${API}/study/count`)
      ]);

      setSessions(historyResponse.data);
      setTotalSessions(countResponse.data.total_sessions);
    } catch (err) {
      setError("Failed to load study statistics. Please refresh.");
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const startStudySession = async () => {
    try {
      setLoading(true);
      setMessage("");
      setMessageType("");
      setError("");

      const response = await axios.post(`${API}/study/start`);

      setMessage(
        `Study session started successfully! Session ID: ${response.data.session_id}`
      );
      setMessageType("success");

      await fetchSessions();
    } catch (err) {
      setMessage(
        err.response?.data?.detail || "Failed to start study session."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  const tools = [
    {
      title: "AI Summary",
      description: "Generate concise summaries from your documents.",
      icon: BookOpen,
      path: "/summary"
    },
    {
      title: "AI Notes",
      description: "Create organized study notes automatically.",
      icon: FileText,
      path: "/notes"
    },
    {
      title: "AI Flashcards",
      description: "Generate question-and-answer flashcards.",
      icon: Brain,
      path: "/flashcards"
    },
    {
      title: "AI Assistant",
      description: "Ask questions about your uploaded documents.",
      icon: MessageSquare,
      path: "/chat"
    }
  ];

  return (
    <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-screen">

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">
          Study Tools
        </h1>

        <p className="text-slate-500 mt-2">
          Explore AI-powered tools to improve your learning.
        </p>
      </div>

      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 sm:p-8 text-white mb-8">
        <div className="flex items-center gap-3 mb-3">
          <Sparkles size={25} />
          <h2 className="text-xl font-bold">
            Your Smart Learning Space
          </h2>
        </div>

        <p className="text-blue-100 max-w-2xl leading-7">
          Organize your study activities, generate learning materials,
          and use AI to understand your academic documents.
        </p>
      </div>

      {/* Study Session */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8 shadow-sm">

        <div className="flex items-center gap-3 mb-4">
          <div className="bg-blue-100 p-3 rounded-xl">
            <Play className="text-blue-600" size={23} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Study Session
            </h2>

            <p className="text-sm text-slate-500">
              Record a new study session and track your activity.
            </p>
          </div>
        </div>

        <button
          onClick={startStudySession}
          disabled={loading}
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50 transition"
        >
          {loading ? (
            <>
              <Loader2 size={19} className="animate-spin" />
              Starting...
            </>
          ) : (
            <>
              <Play size={18} />
              Start Study Session
            </>
          )}
        </button>

        {message && (
          <p className={`mt-4 p-3 rounded-lg text-sm ${
            messageType === "success"
              ? "text-green-700 bg-green-50 border border-green-200"
              : "text-red-700 bg-red-50 border border-red-200"
          }`}>
            {message}
          </p>
        )}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-500 font-medium">
                Total Study Sessions
              </p>

              <p className="text-3xl font-bold text-slate-800 mt-3">
                {dataLoading ? "..." : totalSessions}
              </p>
            </div>

            <div className="bg-blue-100 p-4 rounded-xl">
              <Clock className="text-blue-600" size={27} />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-slate-500 font-medium">
                Last Study Session
              </p>

              <p className="text-lg font-bold text-slate-800 mt-3 break-words">
                {dataLoading
                  ? "Loading..."
                  : sessions.length > 0
                    ? new Date(sessions[0].started_at).toLocaleString()
                    : "No sessions yet"}
              </p>
            </div>

            <div className="bg-indigo-100 p-4 rounded-xl shrink-0">
              <CalendarDays className="text-indigo-600" size={27} />
            </div>
          </div>
        </div>

      </div>

      {/* Session History */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8 shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Study Session History
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Your recent recorded study sessions.
            </p>
          </div>

          <button
            onClick={() => {
              setDataLoading(true);
              fetchSessions();
            }}
            disabled={dataLoading}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <p className="text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-sm">
            {error}
          </p>
        )}

        {dataLoading ? (
          <p className="text-slate-500 py-5">
            Loading study history...
          </p>
        ) : sessions.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="mx-auto text-slate-300 mb-3" size={35} />
            <p className="text-slate-500">
              No study sessions yet. Start your first session!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <div className="bg-blue-50 p-2 rounded-lg">
                    <BookOpen className="text-blue-600" size={19} />
                  </div>

                  <p className="font-medium text-slate-700">
                    Session #{session.id}
                  </p>
                </div>

                <p className="text-sm text-slate-500">
                  {new Date(session.started_at).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Available Study Tools */}
      <div className="mb-5">
        <h2 className="text-xl font-bold text-slate-800">
          Available Study Tools
        </h2>

        <p className="text-slate-500 text-sm mt-1">
          Choose a tool to continue learning.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

        {tools.map((tool) => {
          const Icon = tool.icon;

          return (
            <Link
              to={tool.path}
              key={tool.title}
              className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-blue-300 transition group"
            >
              <div className="bg-blue-100 w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-200 transition">
                <Icon className="text-blue-600" size={25} />
              </div>

              <h2 className="text-xl font-semibold text-slate-800 mb-2">
                {tool.title}
              </h2>

              <p className="text-slate-500 leading-6">
                {tool.description}
              </p>

              <p className="text-blue-600 mt-5 font-semibold text-sm">
                Open Tool →
              </p>
            </Link>
          );
        })}

      </div>
    </main>
  );
}

export default StudyTools;
