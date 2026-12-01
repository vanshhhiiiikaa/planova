"use client";

import { useState } from "react";
import { X, LoaderCircle } from "lucide-react";

export default function TaskModal({
  task,
  initialDueDate = "",
  onClose,
  onSave,
}) {
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [deadline, setDeadline] = useState(task?.deadline || "");
  const [priority, setPriority] = useState(task?.priority || "Medium");
  const [dueDate, setDueDate] = useState(
    task?.due_date || initialDueDate || "",
  );
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    task?.estimated_minutes ?? 60,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim()) {
      setError("Task title is required.");
      return;
    }
    if (
      !Number.isInteger(Number(estimatedMinutes)) ||
      Number(estimatedMinutes) < 1 ||
      Number(estimatedMinutes) > 1440
    ) {
      setError("Duration must be between 1 and 1440 minutes.");
      return;
    }
    setSaving(true);
    setError("");

    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        deadline: deadline.trim() || null,
        due_date: dueDate || null,
        estimated_minutes: Number(estimatedMinutes),
        priority,
      });

      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="bg-white text-gray-900 rounded-2xl w-full max-w-lg p-6 shadow-xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 id="task-modal-title" className="text-xl font-bold">
            {task ? "Edit Task" : "Create New Task"}
          </h2>

          <button
            onClick={onClose}
            disabled={saving}
            aria-label="Close dialog"
            className="text-gray-400 hover:text-gray-700"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="task-title"
              className="block text-sm font-medium mb-2"
            >
              Task Title
            </label>

            <input
              id="task-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
              required
              autoFocus
              className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label
              htmlFor="task-description"
              className="block text-sm font-medium mb-2"
            >
              Description
            </label>

            <textarea
              id="task-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add task details..."
              className="w-full h-24 border border-gray-300 rounded-lg p-3 outline-none focus:border-violet-500 resize-none"
            />
          </div>

          <div>
            <label
              htmlFor="task-deadline"
              className="block text-sm font-medium mb-2"
            >
              Deadline
            </label>

            <input
              id="task-deadline"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              placeholder="Example: Friday, 5 PM"
              className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <div>
              <label
                htmlFor="due-date"
                className="block text-sm font-medium mb-2"
              >
                Due Date
              </label>

              <input
                id="due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3"
              />
            </div>

            <div>
              <label
                htmlFor="estimated-minutes"
                className="block text-sm font-medium mb-2"
              >
                Estimated Duration (minutes)
              </label>

              <input
                id="estimated-minutes"
                type="number"
                min="1"
                max="1440"
                step="1"
                required
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3"
              />

              <p className="text-xs text-gray-500 mt-2">
                Help AI create a more accurate daily schedule.
              </p>
            </div>

            <label
              htmlFor="task-priority"
              className="block text-sm font-medium mb-2"
            >
              Priority
            </label>

            <select
              id="task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 outline-none"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          {error && (
            <p role="alert" className="text-red-600 text-sm">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-5 py-3 border border-gray-300 rounded-lg"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-5 py-3 rounded-lg disabled:opacity-50"
            >
              {saving && <LoaderCircle size={18} className="animate-spin" />}

              {saving ? "Saving..." : task ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
