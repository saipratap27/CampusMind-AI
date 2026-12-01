
import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  Brain,
  Settings,
  GraduationCap,
  BookOpen,
  Sparkles,
  LogOut,
  KeyRound
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "AI Assistant", path: "/chat", icon: MessageSquare },
    { name: "My Documents", path: "/documents", icon: FileText },
    { name: "AI Summary", path: "/summary", icon: BookOpen },
    { name: "AI Notes", path: "/notes", icon: FileText },
    { name: "AI Flashcards", path: "/flashcards", icon: Brain },
    { name: "Change Password", path: "/change-password", icon: KeyRound },
    { name: "Study Tools", path: "/study-tools", icon: Brain }
  ];

  return (
    <aside className="w-64 min-h-screen shrink-0 bg-slate-950 text-white p-5 flex flex-col">

      {/* Logo */}
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="bg-blue-600 p-2 rounded-xl">
          <GraduationCap size={28} className="text-white" />
        </div>

        <div>
          <h1 className="text-lg font-bold">CampusMind AI</h1>
          <p className="text-xs text-slate-400">Smart Learning Platform</p>
        </div>
      </div>

      {/* Navigation */}
      <p className="text-slate-500 text-xs font-semibold tracking-wider mb-4 px-3">
        MAIN MENU
      </p>

      <nav className="space-y-2 flex-1">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="mt-8 border-t border-slate-800 pt-6">

        <p className="text-slate-500 text-xs font-semibold tracking-wider mb-4 px-3">
          PREFERENCES
        </p>

        <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer transition">
          <Settings size={19} />
          Settings
        </div>

        <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700">
          <Sparkles size={20} className="mb-2" />
          <p className="text-sm font-semibold">Keep Learning!</p>
          <p className="text-xs text-blue-100 mt-1">
            Your AI-powered learning companion.
          </p>
        </div>

        {/* Logged-in user */}
        <div className="mt-6 px-4 py-3 rounded-xl bg-slate-900 text-sm">
          <p className="text-xs text-slate-500">Logged in as</p>
          <p className="mt-1 break-all text-slate-200">
            {user?.email || "Loading account..."}
          </p>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="mt-4 w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition"
        >
          <LogOut size={19} />
          Logout
        </button>

      </div>

    </aside>
  );
}

export default Sidebar;
