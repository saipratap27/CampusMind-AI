
import { Link } from "react-router-dom";
import {
  BookOpen,
  FileText,
  Brain,
  MessageSquare,
  Upload,
  Sparkles
} from "lucide-react";

function Dashboard() {
  const features = [
    {
      title: "My Documents",
      description: "Upload and manage your study materials.",
      icon: FileText,
      path: "/documents"
    },
    {
      title: "AI Assistant",
      description: "Ask questions about your documents.",
      icon: MessageSquare,
      path: "/chat"
    },
    {
      title: "AI Summary",
      description: "Generate summaries from study materials.",
      icon: BookOpen,
      path: "/summary"
    },
    {
      title: "AI Notes",
      description: "Create organized notes automatically.",
      icon: FileText,
      path: "/notes"
    },
    {
      title: "AI Flashcards",
      description: "Practice using AI-generated flashcards.",
      icon: Brain,
      path: "/flashcards"
    },
    {
      title: "Study Tools",
      description: "Explore all your learning tools.",
      icon: Sparkles,
      path: "/study-tools"
    }
  ];

  return (
    <div className="p-8 bg-slate-50 min-h-screen">

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">
          Welcome to CampusMind AI 👋
        </h1>

        <p className="text-slate-500 mt-2">
          Your AI-powered campus learning assistant.
        </p>
      </div>

      <div className="bg-blue-600 text-white rounded-2xl p-8 mb-8">
        <h2 className="text-2xl font-bold mb-3">
          Learn Smarter with AI
        </h2>

        <p className="text-blue-100 mb-6">
          Upload your academic documents and use AI to
          understand, summarize and practice your subjects.
        </p>

        <Link
          to="/documents"
          className="inline-flex items-center gap-2 bg-white text-blue-600 px-5 py-3 rounded-lg font-semibold hover:bg-blue-50"
        >
          <Upload size={18} />
          Upload Documents
        </Link>
      </div>

      <h2 className="text-2xl font-bold text-slate-800 mb-5">
        Explore Your Tools
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <Link
              to={feature.path}
              key={feature.title}
              className="bg-white border border-slate-200 rounded-xl p-6 hover:shadow-lg transition"
            >
              <div className="bg-blue-100 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                <Icon size={25} className="text-blue-600" />
              </div>

              <h3 className="text-lg font-bold text-slate-800 mb-2">
                {feature.title}
              </h3>

              <p className="text-slate-500 text-sm">
                {feature.description}
              </p>

              <p className="text-blue-600 font-semibold mt-5 text-sm">
                Explore →
              </p>
            </Link>
          );
        })}

      </div>
    </div>
  );
}

export default Dashboard;
