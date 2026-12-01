
import {
  ListTodo,
  Clock,
  CheckCircle2,
} from "lucide-react";

export default function DashboardStats({ tasks }) {
  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pending = tasks.length - completed;

  const statistics = [
    {
      title: "Total Tasks",
      value: tasks.length,
      icon: ListTodo,
      color: "bg-violet-100 text-violet-600",
    },
    {
      title: "Pending",
      value: pending,
      icon: Clock,
      color: "bg-amber-100 text-amber-600",
    },
    {
      title: "Completed",
      value: completed,
      icon: CheckCircle2,
      color: "bg-green-100 text-green-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-8">
      {statistics.map((stat) => (
        <div
          key={stat.title}
          className="bg-white border border-gray-200 rounded-xl p-6"
        >
          <div className="flex items-center justify-between">

            <p className="text-gray-500">
              {stat.title}
            </p>

            <div className={`p-3 rounded-xl ${stat.color}`}>
              <stat.icon size={22} />
            </div>

          </div>

          <h2 className="text-3xl font-bold mt-2">
            {stat.value}
          </h2>

        </div>
      ))}
    </div>
  );
}
