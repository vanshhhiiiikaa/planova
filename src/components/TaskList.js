
"use client";

import { useState } from "react";
import {
  Search,
  Plus,
  ClipboardList,
} from "lucide-react";

import TaskCard from "./TaskCard";

export default function TaskList({
  tasks,
  toggleTask,
  deleteTask,
  editTask,
  addTask,
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("Newest");

  const priorityOrder = {
    High: 1,
    Medium: 2,
    Low: 3,
  };

  const filteredTasks = tasks
    .filter((task) => {
      const query = search.toLowerCase();

      const matchesSearch =
        task.title.toLowerCase().includes(query) ||
        (task.description || "")
          .toLowerCase()
          .includes(query);

      const matchesFilter =
        filter === "All" ||
        task.status === filter;

      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (sort === "Priority") {
        return (
          priorityOrder[a.priority] -
          priorityOrder[b.priority]
        );
      }

      if (sort === "Oldest") {
        return (
          new Date(a.created_at) -
          new Date(b.created_at)
        );
      }

      return (
        new Date(b.created_at) -
        new Date(a.created_at)
      );
    });

  return (
    <section className="mt-8">

      <div className="flex items-center justify-between mb-5">

        <h2 className="text-xl font-semibold">
          My Tasks
        </h2>

        <button
          onClick={addTask}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg cursor-pointer"
        >
          <Plus size={18} />
          Add Task
        </button>

      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">

        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 flex-1">

          <Search size={18} className="text-gray-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your tasks..."
            className="w-full py-3 outline-none"
          />

        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="bg-white border border-gray-200 rounded-lg px-4 py-3"
        >
          <option value="Newest">Newest first</option>
          <option value="Oldest">Oldest first</option>
          <option value="Priority">Priority</option>
        </select>

      </div>

      <div className="flex flex-wrap gap-2 mb-5">

        {["All", "Pending", "Completed"].map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer ${
              filter === item
                ? "bg-violet-600 text-white"
                : "bg-white border border-gray-200 text-gray-600"
            }`}
          >
            {item}
          </button>
        ))}

      </div>

      {filteredTasks.length === 0 ? (

        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">

          <ClipboardList
            size={40}
            className="mx-auto text-gray-400 mb-3"
          />

          <p className="text-gray-500">
            No matching tasks found.
          </p>

        </div>

      ) : (

        <div className="space-y-4">

          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              toggleTask={toggleTask}
              deleteTask={deleteTask}
              editTask={editTask}
            />
          ))}

        </div>

      )}

    </section>
  );
}
