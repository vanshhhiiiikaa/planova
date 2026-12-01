
"use client";

import { useState } from "react";
import {
  Zap,
  LayoutDashboard,
  Sparkles,
  ListTodo,
  CalendarDays,
  Files,
  Settings,
  ClipboardList,
} from "lucide-react";

export default function Home() {
  const [input, setInput] = useState("");

  const menu = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "AI Assistant", icon: Sparkles },
    { name: "My Tasks", icon: ListTodo },
    { name: "Calendar", icon: CalendarDays },
    { name: "Documents", icon: Files },
    { name: "Settings", icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900">

      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white p-6">
        <div className="flex items-center gap-2 mb-12">
          <Zap className="text-violet-400" />
          <h1 className="text-2xl font-bold">FlowPilot AI</h1>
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
      </aside>

      {/* Main Dashboard */}
      <main className="flex-1 p-8">

        <h1 className="text-3xl font-bold">
          Welcome to FlowPilot AI 👋
        </h1>

        <p className="text-gray-500 mt-2">
          Organise your tasks and simplify your workflow.
        </p>

        {/* Statistics */}
        <div className="grid grid-cols-3 gap-5 mt-8">
          {["Total Tasks", "Pending", "Completed"].map(
            (title) => (
              <div
                key={title}
                className="bg-white border border-gray-200 rounded-xl p-6"
              >
                <p className="text-gray-500">{title}</p>
                <h2 className="text-3xl font-bold mt-2">0</h2>
              </div>
            )
          )}
        </div>

        {/* AI Input */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 mt-8">

          <div className="flex items-center gap-2">
            <Sparkles className="text-violet-600" />
            <h2 className="text-xl font-semibold">
              AI Task Extraction
            </h2>
          </div>

          <p className="text-gray-500 mt-2">
            Paste any email, message or note to extract tasks.
          </p>

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Example: Submit the assignment by Friday and attend the meeting at 10 AM..."
            className="w-full h-36 border border-gray-300 rounded-lg p-4 mt-5 outline-none focus:border-violet-500 resize-none"
          />

          <button
            disabled
            className="bg-violet-600 text-white px-6 py-3 rounded-lg mt-4 disabled:opacity-50"
          >
            Extract Tasks
          </button>

        </div>

        {/* Tasks Section */}
        <h2 className="text-xl font-semibold mt-8 mb-4">
          Today's Tasks
        </h2>

        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
          <ClipboardList
            size={40}
            className="mx-auto text-gray-400 mb-3"
          />
          <p className="text-gray-500">No tasks yet</p>
        </div>

      </main>
    </div>
  );
}
