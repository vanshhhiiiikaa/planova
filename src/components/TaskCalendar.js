"use client";

import { useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  AlertCircle,
  Clock,
  CheckCircle2,
  CalendarClock,
} from "lucide-react";

import TaskCard from "@/components/TaskCard";

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function TaskCalendar({
  tasks,
  toggleTask,
  deleteTask,
  editTask,
  addTask,
}) {
  const today = formatDate(new Date());

  const [currentMonth, setCurrentMonth] = useState(() => new Date());

  const [selectedDate, setSelectedDate] = useState(today);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLabel = currentMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const priorityColors = {
    High: "bg-red-500",
    Medium: "bg-amber-500",
    Low: "bg-green-500",
  };

  const overdueTasks = tasks.filter(
    (task) =>
      task.due_date && task.due_date < today && task.status === "Pending",
  );

  const upcomingTasks = tasks
    .filter(
      (task) =>
        task.due_date && task.due_date >= today && task.status === "Pending",
    )
    .sort((a, b) => a.due_date.localeCompare(b.due_date));

  const todayTasks = tasks.filter(
    (task) => task.due_date === today && task.status === "Pending",
  );

  const selectedTasks = tasks.filter((task) => task.due_date === selectedDate);

  const undatedTasks = tasks.filter(
    (task) => !task.due_date && task.status === "Pending",
  );

  function changeMonth(direction) {
    const nextMonth = new Date(year, month + direction, 1);

    setCurrentMonth(nextMonth);
    setSelectedDate(formatDate(nextMonth));
  }

  function goToToday() {
    setCurrentMonth(new Date());
    setSelectedDate(today);
  }

  function openDate(date) {
    setCurrentMonth(new Date(date + "T00:00:00"));

    setSelectedDate(date);
  }

  return (
    <section className="space-y-6">
      {/* Header */}

      <div>
        <h1 className="text-3xl font-bold">Task Calendar</h1>

        <p className="text-gray-500 mt-2">
          Visualise deadlines and organise your upcoming work.
        </p>
      </div>

      {/* Calendar statistics */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <CalendarClock className="text-violet-600 mb-3" />

          <p className="text-sm text-gray-500">Due Today</p>

          <h2 className="text-3xl font-bold mt-1">{todayTasks.length}</h2>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <AlertCircle className="text-red-500 mb-3" />

          <p className="text-sm text-gray-500">Overdue Tasks</p>

          <h2 className="text-3xl font-bold text-red-600 mt-1">
            {overdueTasks.length}
          </h2>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <CalendarDays className="text-blue-500 mb-3" />

          <p className="text-sm text-gray-500">Upcoming Tasks</p>

          <h2 className="text-3xl font-bold mt-1">{upcomingTasks.length}</h2>
        </div>
      </div>

      {/* Calendar */}

      <div className="bg-white border border-gray-200 rounded-xl p-3 md:p-6">
        <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
          <h2 className="text-xl font-semibold">{monthLabel}</h2>

          <div className="flex items-center gap-2">
            <button
              onClick={goToToday}
              className="border border-gray-300 px-4 py-2 rounded-lg text-sm hover:bg-gray-100"
            >
              Today
            </button>

            <button
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="border border-gray-300 p-2 rounded-lg hover:bg-gray-100"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="border border-gray-300 p-2 rounded-lg hover:bg-gray-100"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Weekdays */}

        <div className="grid grid-cols-7 gap-1 md:gap-2 mb-2">
          {weekdays.map((day) => (
            <div
              key={day}
              className="text-center text-xs md:text-sm font-medium text-gray-500 py-2"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar dates */}

        <div className="grid grid-cols-7 gap-1 md:gap-2">
          {Array.from({ length: firstDay }).map((_, index) => (
            <div
              key={`empty-${index}`}
              className="min-h-[65px] md:min-h-[110px]"
            />
          ))}

          {Array.from({ length: daysInMonth }, (_, index) => index + 1).map(
            (day) => {
              const date = formatDate(new Date(year, month, day));

              const dayTasks = tasks.filter((task) => task.due_date === date);

              const isToday = date === today;
              const isSelected = date === selectedDate;

              return (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  aria-label={`${date}, ${dayTasks.length} tasks`}
                  aria-pressed={isSelected}
                  className={`min-h-[65px] md:min-h-[110px]
                  min-w-0 border rounded-lg p-1 md:p-2
                  text-left flex flex-col transition
                  ${
                    isSelected
                      ? "border-violet-500 bg-violet-50"
                      : "border-gray-200 hover:bg-gray-50"
                  }
                `}
                >
                  <span
                    className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full
                    ${isToday ? "bg-violet-600 text-white" : "text-gray-700"}
                  `}
                  >
                    {day}
                  </span>

                  {/* Desktop task labels */}

                  <div className="hidden md:flex flex-col gap-1 mt-1 w-full">
                    {dayTasks.slice(0, 2).map((task) => (
                      <div
                        key={task.id}
                        className={`text-[10px] px-1 py-1 rounded truncate
                        ${
                          task.status === "Completed"
                            ? "bg-gray-100 text-gray-400 line-through"
                            : task.priority === "High"
                              ? "bg-red-100 text-red-700"
                              : task.priority === "Medium"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-green-100 text-green-700"
                        }
                      `}
                      >
                        {task.title}
                      </div>
                    ))}
                  </div>

                  {/* Mobile task indicators */}

                  <div className="flex md:hidden gap-1 flex-wrap mt-2">
                    {dayTasks.slice(0, 3).map((task) => (
                      <span
                        key={task.id}
                        className={`w-2 h-2 rounded-full ${
                          task.status === "Completed"
                            ? "bg-gray-400"
                            : priorityColors[task.priority] || "bg-gray-400"
                        }`}
                      />
                    ))}
                  </div>

                  {dayTasks.length > 2 && (
                    <span className="hidden md:block text-[10px] text-gray-500 mt-1">
                      +{dayTasks.length - 2} more
                    </span>
                  )}

                  {dayTasks.length > 3 && (
                    <span className="md:hidden text-[10px] text-gray-500">
                      +{dayTasks.length - 3}
                    </span>
                  )}
                </button>
              );
            },
          )}
        </div>

        {/* Legend */}

        <div className="flex flex-wrap gap-4 mt-6 text-xs text-gray-500">
          {Object.entries(priorityColors).map(([priority, color]) => (
            <div key={priority} className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${color}`} />
              {priority}
            </div>
          ))}

          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-gray-400" />
            Completed
          </div>
        </div>
      </div>

      {/* Selected date tasks */}

      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <div className="flex items-center justify-between gap-3 flex-wrap mb-5">
          <div>
            <h2 className="text-xl font-semibold">
              {new Date(selectedDate + "T00:00:00").toLocaleDateString(
                "en-IN",
                {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                },
              )}
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              {selectedTasks.length} task(s) scheduled
            </p>
          </div>

          <button
            onClick={() => addTask(selectedDate)}
            className="flex items-center gap-2 bg-violet-600 text-white px-4 py-2 rounded-lg hover:bg-violet-700"
          >
            <Plus size={18} />
            Add Task
          </button>
        </div>

        {selectedTasks.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            <CalendarDays size={36} className="mx-auto mb-3 text-gray-300" />

            <p>No tasks scheduled for this date.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {selectedTasks.map((task) => (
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
      </div>

      {/* Overdue tasks */}

      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <AlertCircle className="text-red-500" />

          <h2 className="text-xl font-semibold">Overdue Tasks</h2>
        </div>

        {overdueTasks.length === 0 ? (
          <div className="flex items-center gap-2 text-green-600 text-sm">
            <CheckCircle2 size={18} />
            No overdue tasks.
          </div>
        ) : (
          <div className="space-y-3">
            {overdueTasks.map((task) => (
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
      </div>

      {/* Upcoming deadlines */}

      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="text-violet-600" />

          <h2 className="text-xl font-semibold">Upcoming Deadlines</h2>
        </div>

        {upcomingTasks.length === 0 ? (
          <p className="text-gray-500 text-sm">No upcoming deadlines.</p>
        ) : (
          <div className="space-y-3">
            {upcomingTasks.slice(0, 10).map((task) => (
              <button
                key={task.id}
                onClick={() => openDate(task.due_date)}
                className="w-full flex items-center justify-between gap-3 border-b border-gray-100 py-3 text-left hover:bg-gray-50"
              >
                <div className="min-w-0">
                  <p className="font-medium break-words">{task.title}</p>

                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(task.due_date + "T00:00:00").toLocaleDateString(
                      "en-IN",
                    )}
                  </p>
                </div>

                <span
                  className={`w-3 h-3 rounded-full shrink-0 ${
                    priorityColors[task.priority] || "bg-gray-400"
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tasks without dates */}

      {undatedTasks.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
          <h2 className="font-semibold text-amber-800">
            Tasks Without Due Dates
          </h2>

          <p className="text-sm text-amber-700 mt-2 mb-4">
            {undatedTasks.length} pending task(s) do not have a structured due
            date. Assign dates to display them on your calendar.
          </p>

          <div className="space-y-2">
            {undatedTasks.map((task) => (
              <button
                key={task.id}
                onClick={() => editTask(task)}
                className="block text-sm text-amber-900 underline text-left"
              >
                {task.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
