"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, LogOut } from "lucide-react";
import DailyPlanner from "@/components/DailyPlanner";
import AIAssistant from "@/components/AIAssistant";
import TaskCalendar from "@/components/TaskCalendar";

import { supabase } from "@/lib/supabase";

import Sidebar from "@/components/Sidebar";
import DashboardStats from "@/components/DashboardStats";
import AIExtractor from "@/components/AIExtractor";
import TaskList from "@/components/TaskList";
import TaskModal from "@/components/TaskModal";

export default function Home() {
  const router = useRouter();
  const [activePage, setActivePage] = useState("Dashboard");
  const [initialDueDate, setInitialDueDate] = useState("");

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Authentication and database loading

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const { data, error: authError } = await supabase.auth.getUser();

        if (!active) return;

        if (authError || !data.user) {
          router.replace("/login");
          return;
        }

        setUser(data.user);

        const { data: savedTasks, error: dbError } = await supabase
          .from("tasks")
          .select("*")
          .eq("user_id", data.user.id)
          .order("created_at", { ascending: false });

        if (dbError) throw dbError;

        if (active) {
          setTasks(savedTasks || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, [router]);

  // Logout

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
      return;
    }

    setUser(null);
    setTasks([]);
    router.replace("/login");
  }

  // AI task extraction

  async function extractTasks() {
    if (!input.trim() || loading || !user) return;

    setLoading(true);
    setError("");

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !sessionData.session) {
        throw new Error("Please log in again.");
      }

      const response = await fetch("/api/extract-tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionData.session.access_token}`,
        },
        body: JSON.stringify({
          text: input,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to extract tasks.");
      }

      if (!Array.isArray(result.tasks)) {
        throw new Error("Invalid AI response.");
      }

      const newTasks = result.tasks
        .filter((task) => typeof task?.title === "string" && task.title.trim())
        .map((task) => ({
          user_id: user.id,
          title: task.title.trim(),
          description:
            typeof task.description === "string" ? task.description : "",
          deadline: typeof task.deadline === "string" ? task.deadline : null,
          priority: ["High", "Medium", "Low"].includes(task.priority)
            ? task.priority
            : "Medium",
          status: "Pending",
        }));

      if (newTasks.length === 0) {
        throw new Error("No actionable tasks found. Try adding more details.");
      }

      const { data: savedTasks, error: dbError } = await supabase
        .from("tasks")
        .insert(newTasks)
        .select();

      if (dbError) throw dbError;

      setTasks((previous) => [...savedTasks, ...previous]);

      setInput("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Open create task modal

  function addTask(date = "") {
    setEditingTask(null);

    setInitialDueDate(typeof date === "string" ? date : "");

    setShowModal(true);
  }

  // Open edit task modal

  function editTask(task) {
    setInitialDueDate("");
    setEditingTask(task);
    setShowModal(true);
  }

  // Close modal

  function closeModal() {
    setShowModal(false);
    setEditingTask(null);
    setInitialDueDate("");
  }

  // Create or update task

  async function saveTask(taskData) {
    if (!user) {
      throw new Error("Please log in again.");
    }

    setError("");

    if (editingTask) {
      const { data, error } = await supabase
        .from("tasks")
        .update(taskData)
        .eq("id", editingTask.id)
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) throw error;

      setTasks((previous) =>
        previous.map((task) => (task.id === data.id ? data : task)),
      );
    } else {
      const { data, error } = await supabase
        .from("tasks")
        .insert({
          ...taskData,
          user_id: user.id,
          status: "Pending",
        })
        .select()
        .single();

      if (error) throw error;

      setTasks((previous) => [data, ...previous]);
    }
  }

  // Toggle task completion

  async function toggleTask(id) {
    if (!user) return;

    const task = tasks.find((item) => item.id === id);

    if (!task) return;

    setError("");

    const newStatus = task.status === "Completed" ? "Pending" : "Completed";

    const { data, error } = await supabase
      .from("tasks")
      .update({ status: newStatus })
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      setError(error.message);
      return;
    }

    setTasks((previous) =>
      previous.map((item) => (item.id === id ? data : item)),
    );
  }

  // Delete task

  async function deleteTask(id) {
    if (!user) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (!confirmed) return;

    setError("");

    const { data, error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .single();

    if (error) {
      setError(error.message);
      return;
    }

    setTasks((previous) => previous.filter((task) => task.id !== data.id));
  }

  // Authentication loading screen

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoaderCircle
            size={40}
            className="animate-spin text-violet-600 mx-auto"
          />
          <p className="text-gray-500 mt-4">Loading Planova AI...</p>
        </div>
      </div>
    );
  }

  // Main dashboard

  // Main dashboard

  return (
    <div className="min-h-screen flex bg-gray-50 text-gray-900">
      <Sidebar
        user={user}
        logout={logout}
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="flex-1 min-w-0 p-5 md:p-10">
        {/* Mobile navigation */}

        <div className="md:hidden flex items-center gap-3 mb-6">
          <select
            value={activePage}
            onChange={(e) => setActivePage(e.target.value)}
            className="flex-1 bg-white border border-gray-200 rounded-lg p-3"
          >
            <option value="Dashboard">Dashboard</option>
            <option value="My Tasks">My Tasks</option>
            <option value="Daily Planner">Daily Planner</option>
            <option value="AI Assistant">AI Assistant</option>
            <option value="Calendar">Calendar</option>
          </select>

          <button
            onClick={logout}
            aria-label="Logout"
            className="text-red-500 p-2"
          >
            <LogOut size={22} />
          </button>
        </div>

        {/* Dashboard */}

        {activePage === "Dashboard" && (
          <>
            <h1 className="text-3xl font-bold">Dashboard</h1>

            <p className="text-gray-500 mt-2">
              Welcome to your intelligent productivity workspace.
            </p>

            <DashboardStats tasks={tasks} />

            <AIExtractor
              input={input}
              setInput={setInput}
              extractTasks={extractTasks}
              loading={loading}
              error={error}
            />

            <TaskList
              tasks={tasks}
              toggleTask={toggleTask}
              deleteTask={deleteTask}
              editTask={editTask}
              addTask={addTask}
            />
          </>
        )}

        {/* My Tasks */}

        {activePage === "My Tasks" && (
          <>
            <h1 className="text-3xl font-bold">Task Management</h1>

            <p className="text-gray-500 mt-2">
              Create, organise and manage your tasks.
            </p>

            <DashboardStats tasks={tasks} />

            {error && (
              <p role="alert" className="text-red-600 mt-4">
                {error}
              </p>
            )}

            <TaskList
              tasks={tasks}
              toggleTask={toggleTask}
              deleteTask={deleteTask}
              editTask={editTask}
              addTask={addTask}
            />
          </>
        )}

        {/* Daily Planner */}

        {activePage === "Daily Planner" && <DailyPlanner />}

        {/* Task Modal */}

        {showModal && (
          <TaskModal
            task={editingTask}
            initialDueDate={initialDueDate}
            onClose={closeModal}
            onSave={saveTask}
          />
        )}
        {/* AI Assistant */}

        {activePage === "AI Assistant" && <AIAssistant />}
        {/* Calendar */}

        {activePage === "Calendar" && (
          <TaskCalendar
            tasks={tasks}
            toggleTask={toggleTask}
            deleteTask={deleteTask}
            editTask={editTask}
            addTask={addTask}
          />
        )}
      </main>
    </div>
  );
}
