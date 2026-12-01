
"use client";

import { useState } from "react";
import {
  CalendarDays,
  Sparkles,
  Clock,
  LoaderCircle,
  Coffee,
  Lightbulb,
  AlertCircle,
} from "lucide-react";

import { supabase } from "@/lib/supabase";

function getLocalDate() {
  const now = new Date();

  return new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  )
    .toISOString()
    .split("T")[0];
}

export default function DailyPlanner() {
  const [date, setDate] = useState(getLocalDate);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [preferences, setPreferences] = useState("");

  const [plan, setPlan] = useState(null);
  const [unscheduledTasks, setUnscheduledTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generatePlan(e) {
    e.preventDefault();

    if (loading) return;

    if (!date || startTime >= endTime) {
      setError("Please select a valid date and working hours.");
      return;
    }

    setLoading(true);
    setError("");
    setPlan(null);
    setUnscheduledTasks([]);

    try {
      const { data, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !data.session) {
        throw new Error("Please log in again.");
      }

      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({
          date,
          startTime,
          endTime,
          preferences,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to generate plan."
        );
      }

      setPlan(result.plan);
      setUnscheduledTasks(result.unscheduledTasks || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const priorityColors = {
    High: "bg-red-100 text-red-700",
    Medium: "bg-amber-100 text-amber-700",
    Low: "bg-green-100 text-green-700",
    None: "bg-gray-100 text-gray-600",
  };

  return (
    <section className="space-y-6">

      <div>
        <h1 className="text-3xl font-bold">
          Smart Daily Planner
        </h1>

        <p className="text-gray-500 mt-2">
          Let AI organise your tasks into a productive day.
        </p>
      </div>

      <form
        onSubmit={generatePlan}
        className="bg-white border border-gray-200 rounded-xl p-6 space-y-5"
      >

        <div className="flex items-center gap-2">
          <CalendarDays className="text-violet-600" />

          <h2 className="text-xl font-semibold">
            Plan Your Day
          </h2>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Planning Date
          </label>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg p-3"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <div>
            <label className="block text-sm font-medium mb-2">
              Start Time
            </label>

            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              End Time
            </label>

            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>

        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Additional Preferences
          </label>

          <textarea
            value={preferences}
            onChange={(e) => setPreferences(e.target.value)}
            maxLength={1000}
            placeholder="I prefer difficult tasks in the morning, lunch at 1 PM..."
            className="w-full h-24 border border-gray-300 rounded-lg p-3 resize-none outline-none focus:border-violet-500"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-lg disabled:opacity-50"
        >
          {loading ? (
            <>
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
              Generating Your Plan...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Generate Daily Plan
            </>
          )}
        </button>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 text-red-600 text-sm"
          >
            <AlertCircle size={18} />
            {error}
          </div>
        )}

      </form>

      {plan && (
        <>

          <div className="bg-violet-50 border border-violet-200 rounded-xl p-6">

            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="text-violet-600" />

              <h2 className="font-semibold text-violet-900">
                Your AI-Generated Plan
              </h2>
            </div>

            <p className="text-violet-800">
              {plan.summary}
            </p>

          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6">

            <h2 className="text-xl font-semibold mb-6">
              Daily Schedule
            </h2>

            <div className="space-y-4">

              {plan.schedule.map((item, index) => (
                <div
                  key={index}
                  className={`flex items-start gap-4 border-l-4 rounded-lg p-4 ${
                    item.type === "break"
                      ? "border-gray-400 bg-gray-50"
                      : "border-violet-500 bg-violet-50/40"
                  }`}
                >

                  <div className="mt-1">
                    {item.type === "break" ? (
                      <Coffee className="text-gray-500" />
                    ) : (
                      <Clock className="text-violet-600" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">

                    <p className="text-sm text-gray-500">
                      {item.start_time} – {item.end_time}
                    </p>

                    <h3 className="font-semibold mt-1 break-words">
                      {item.title}
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                      {item.reason}
                    </p>

                  </div>

                  {item.type === "task" && (
                    <span
                      className={`text-xs px-3 py-1 rounded-full ${
                        priorityColors[item.priority] ||
                        priorityColors.Medium
                      }`}
                    >
                      {item.priority}
                    </span>
                  )}

                </div>
              ))}

              {plan.schedule.length === 0 && (
                <p className="text-gray-500">
                  No tasks could fit into this schedule.
                </p>
              )}

            </div>
          </div>

          {Array.isArray(plan.recommendations) &&
            plan.recommendations.length > 0 && (

            <div className="bg-white border border-gray-200 rounded-xl p-6">

              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="text-amber-500" />

                <h2 className="text-xl font-semibold">
                  AI Recommendations
                </h2>
              </div>

              <ul className="space-y-3">

                {plan.recommendations.map((item, index) => (
                  <li
                    key={index}
                    className="bg-amber-50 text-gray-700 rounded-lg p-3 text-sm"
                  >
                    {item}
                  </li>
                ))}

              </ul>

            </div>
          )}

          {unscheduledTasks.length > 0 && (

            <div className="bg-white border border-gray-200 rounded-xl p-6">

              <h2 className="text-xl font-semibold mb-4">
                Unscheduled Tasks
              </h2>

              <p className="text-gray-500 text-sm mb-4">
                These tasks were not included in this plan.
              </p>

              {unscheduledTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 border-b border-gray-100 py-3"
                >
                  <span>{task.title}</span>

                  <span
                    className={`text-xs px-3 py-1 rounded-full ${
                      priorityColors[task.priority] ||
                      priorityColors.Medium
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
              ))}

            </div>
          )}

        </>
      )}

    </section>
  );
}
