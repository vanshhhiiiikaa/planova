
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
} from "lucide-react";

export default function Sidebar({ user, logout }) {
  const menu = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "AI Assistant", icon: Sparkles },
    { name: "My Tasks", icon: ListTodo },
    { name: "Calendar", icon: CalendarDays },
    { name: "Documents", icon: Files },
    { name: "Settings", icon: Settings },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 shrink-0 bg-gray-900 text-white p-6">

      <div className="flex items-center gap-2 mb-12">
        <Zap className="text-violet-400" />
        <h1 className="text-2xl font-bold">
          Planova AI
        </h1>
      </div>

      <nav className="space-y-2">
        {menu.map((item, index) => (
          <div
            key={item.name}
            className={`flex items-center gap-3 p-3 rounded-lg ${
              index === 0
                ? "bg-violet-600"
                : "text-gray-400"
            }`}
          >
            <item.icon size={20} />
            {item.name}
          </div>
        ))}
      </nav>

      <div className="mt-auto pt-10">
        <div className="border-t border-gray-700 pt-5">

          <p className="text-xs text-gray-400 mb-4 break-all">
            {user?.email}
          </p>

          <button
            onClick={logout}
            className="flex items-center gap-3 text-red-400 hover:text-red-300 cursor-pointer"
          >
            <LogOut size={20} />
            Logout
          </button>

        </div>
      </div>

    </aside>
  );
}
