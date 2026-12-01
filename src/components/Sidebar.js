"use client";

import {
  Zap,
  LayoutDashboard,
  Sparkles,
  ListTodo,
  CalendarDays,
  Files,
  Settings,
  LogOut,
  CalendarClock,
} from "lucide-react";

export default function Sidebar({ user, logout, activePage, setActivePage }) {
  const menu = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "AI Assistant", icon: Sparkles },
    { name: "My Tasks", icon: ListTodo },
    { name: "Daily Planner", icon: CalendarClock },
    { name: "Calendar", icon: CalendarDays, disabled: true },
    { name: "Documents", icon: Files, disabled: true },
    { name: "Settings", icon: Settings, disabled: true },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 shrink-0 bg-gray-900 text-white p-6">
      <div className="flex items-center gap-2 mb-12">
        <Zap className="text-violet-400" />

        <h1 className="text-2xl font-bold">Planova AI</h1>
      </div>

      <nav className="space-y-2">
        {menu.map((item) => (
          <button
            key={item.name}
            disabled={item.disabled}
            onClick={() => setActivePage(item.name)}
            className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition ${
              activePage === item.name
                ? "bg-violet-600 text-white"
                : item.disabled
                  ? "text-gray-600 cursor-not-allowed"
                  : "text-gray-400 hover:bg-gray-800 cursor-pointer"
            }`}
          >
            <item.icon size={20} />

            <span className="flex-1">{item.name}</span>

            {item.disabled && <span className="text-[10px]">Soon</span>}
          </button>
        ))}
      </nav>

      <div className="mt-auto pt-10">
        <div className="border-t border-gray-700 pt-5">
          <p className="text-xs text-gray-400 mb-4 break-all">{user?.email}</p>

          <button
            onClick={logout}
            className="flex items-center gap-3 text-red-400 hover:text-red-300"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}
