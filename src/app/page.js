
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
  Trash2,
  LoaderCircle,
} from "lucide-react";

export default function Home() {
  const [input, setInput] = useState("");
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const menu = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "AI Assistant", icon: Sparkles },
    { name: "My Tasks", icon: ListTodo },
    { name: "Calendar", icon: CalendarDays },
    { name: "Documents", icon: Files },
    { name: "Settings", icon: Settings },
  ];

  // Extract tasks using our AI backend
  async function extractTasks() {
    if (!input.trim() || loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/extract-tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: input }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      if (!Array.isArray(data.tasks)) {
        throw new Error("Invalid AI response.");
      }

      if (data.tasks.length === 0) {
        setError("No actionable tasks found in your text.");
        return;
      }

      const newTasks = data.tasks.map((task) => ({
        ...task,
        id: crypto.randomUUID(),
        status: "Pending",
      }));

      setTasks((previous) => [...previous, ...newTasks]);
      setInput("");

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Toggle task completion
  function toggleTask(id) {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? {
              ...task,
              status:
                task.status === "Completed"
                  ? "Pending"
                  : "Completed",
            }
          : task
      )
    );
  }

  // Delete a task
  function deleteTask(id) {
    setTasks((previous) =>
      previous.filter((task) => task.id !== id)
    );
  }

  // Calculate dashboard statistics
  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pending = tasks.length - completed;

  const statistics = [
    { title: "Total Tasks", value: tasks.length },
    { title: "Pending", value: pending },
    { title: "Completed", value: completed },
  ];

  function priorityColor(priority) {
    if (priority === "High") {
      return "bg-red-100 text-red-700";
    }

    if (priority === "Medium") {
      return "bg-yellow-100 text-yellow-700";
    }

    return "bg-green-100 text-green-700";
  }

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900">

      {/* Sidebar */}
      <aside className="hidden md:block w-64 shrink-0 bg-gray-900 text-white p-6">

        <div className="flex items-center gap-2 mb-12">
          <Zap className="text-violet-400" />
          <h1 className="text-2xl font-bold">
            FlowPilot AI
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

      </aside>

      {/* Main Dashboard */}
      <main className="flex-1 min-w-0 p-5 md:p-8">

        <h1 className="text-3xl font-bold">
          Welcome to FlowPilot AI 👋
        </h1>

        <p className="text-gray-500 mt-2">
          Organise your tasks and simplify your workflow.
        </p>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-8">
          {statistics.map((stat) => (
            <div
              key={stat.title}
              className="bg-white border border-gray-200 rounded-xl p-6"
            >
              <p className="text-gray-500">
                {stat.title}
              </p>

              <h2 className="text-3xl font-bold mt-2">
                {stat.value}
              </h2>
            </div>
          ))}
        </div>

        {/* AI Task Extraction */}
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
            onClick={extractTasks}
            disabled={loading || !input.trim()}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-lg mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
                Extracting Tasks...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Extract Tasks
              </>
            )}
          </button>

          {error && (
            <p role="alert" className="text-red-600 mt-3">
              {error}
            </p>
          )}

        </div>

        {/* Task List */}
        <h2 className="text-xl font-semibold mt-8 mb-4">
          My Tasks
        </h2>

        {tasks.length === 0 ? (

          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">

            <ClipboardList
              size={40}
              className="mx-auto text-gray-400 mb-3"
            />

            <p className="text-gray-500">
              No tasks yet. Extract your first task!
            </p>

          </div>

        ) : (

          <div className="space-y-4">

            {tasks.map((task) => (
              <div
                key={task.id}
                className="flex items-start gap-4 bg-white border border-gray-200 rounded-xl p-5"
              >

                <input
                  type="checkbox"
                  aria-label={`Complete ${task.title}`}
                  checked={task.status === "Completed"}
                  onChange={() => toggleTask(task.id)}
                  className="w-5 h-5 mt-1 accent-violet-600 cursor-pointer"
                />

                <div className="flex-1 min-w-0">

                  <h3
                    className={`font-semibold ${
                      task.status === "Completed"
                        ? "line-through text-gray-400"
                        : ""
                    }`}
                  >
                    {task.title}
                  </h3>

                  <p className="text-gray-500 text-sm mt-1">
                    {task.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 mt-3">

                    <span className="flex items-center gap-1 text-sm text-gray-500">
                      <CalendarDays size={15} />
                      {task.deadline || "No deadline"}
                    </span>

                    <span
                      className={`text-xs font-medium px-3 py-1 rounded-full ${priorityColor(
                        task.priority
                      )}`}
                    >
                      {task.priority} Priority
                    </span>

                    {task.status === "Completed" && (
                      <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full">
                        Completed
                      </span>
                    )}

                  </div>
                </div>

                <button
                  onClick={() => deleteTask(task.id)}
                  aria-label={`Delete ${task.title}`}
                  className="text-gray-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 size={20} />
                </button>

              </div>
            ))}

          </div>

        )}

      </main>
    </div>
  );
}
