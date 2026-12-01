"use client";

import { CalendarDays, Pencil, Trash2, Clock } from "lucide-react";

export default function TaskCard({ task, toggleTask, deleteTask, editTask }) {
  const priorityColors = {
    High: "bg-red-100 text-red-700",
    Medium: "bg-amber-100 text-amber-700",
    Low: "bg-green-100 text-green-700",
  };

  const completed = task.status === "Completed";

  return (
    <div className="flex items-start gap-4 bg-white border border-gray-200 rounded-xl p-5 hover:shadow-sm transition">
      <input
        type="checkbox"
        checked={completed}
        onChange={() => toggleTask(task.id)}
        aria-label={`Complete ${task.title}`}
        className="w-5 h-5 mt-1 accent-violet-600 cursor-pointer"
      />

      <div className="flex-1 min-w-0">
        <h3
          className={`font-semibold break-words ${
            completed ? "line-through text-gray-400" : "text-gray-900"
          }`}
        >
          {task.title}
        </h3>

        <p className="text-gray-500 text-sm mt-1 break-words">
          {task.description}
        </p>

        <div className="flex flex-wrap items-center gap-3 mt-3">
          <span className="flex items-center gap-1 text-sm text-gray-500">
            <CalendarDays size={15} />
            {task.due_date
              ? new Date(task.due_date + "T00:00:00").toLocaleDateString(
                  "en-IN",
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  },
                )
              : task.deadline || "No deadline"}
          </span>
          <span className="flex items-center gap-1 text-sm text-gray-500">
            <Clock size={15} />
            {task.estimated_minutes ?? 60} min
          </span>

          <span
            className={`text-xs font-medium px-3 py-1 rounded-full ${
              priorityColors[task.priority] || priorityColors.Medium
            }`}
          >
            {task.priority} Priority
          </span>

          {completed && (
            <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full">
              Completed
            </span>
          )}
        </div>
      </div>

      <button
        onClick={() => editTask(task)}
        aria-label={`Edit ${task.title}`}
        className="text-gray-400 hover:text-violet-600 cursor-pointer"
      >
        <Pencil size={18} />
      </button>

      <button
        onClick={() => deleteTask(task.id)}
        aria-label={`Delete ${task.title}`}
        className="text-gray-400 hover:text-red-600 cursor-pointer"
      >
        <Trash2 size={18} />
      </button>
    </div>
  );
}
