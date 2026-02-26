"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import TaskModal from "@/components/task-modal";
import { Task } from "@/types/task";

export default function Dashboard() {
  const router = useRouter();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [mounted, setMounted] = useState(false);

  const [editTask, setEditTask] = useState<Task | null>(null);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "All" | "Todo" | "In Progress" | "Completed"
  >("All");

  const [sortAsc, setSortAsc] = useState(true);

  useEffect(() => {
    setMounted(true);

    const saved = localStorage.getItem("tasks");
    if (saved) {
      setTasks(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks, mounted]);

  const saveTask = (task: Task) => {
    const exists = tasks.find((t) => t.id === task.id);

    if (exists) {
      setTasks(tasks.map((t) => (t.id === task.id ? task : t)));
    } else {
      setTasks([...tasks, task]);
    }

    setEditTask(null);
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const logout = () => {
    localStorage.removeItem("auth");
    router.push("/login");
  };

  const filteredTasks = tasks
    .filter((task) => {
      const matchesSearch = task.title
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        filterStatus === "All" || task.status === filterStatus;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const dateA = new Date(a.dueDate).getTime();
      const dateB = new Date(b.dueDate).getTime();
      return sortAsc ? dateA - dateB : dateB - dateA;
    });

  if (!mounted) return null;

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">Task Dashboard</h1>

        <div className="flex gap-2">
          <TaskModal onSave={saveTask} existing={editTask} />
          <Button onClick={logout}>Logout</Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded"
        />

        <select
          value={filterStatus}
          onChange={(e) =>
            setFilterStatus(
              e.target.value as "All" | "Todo" | "In Progress" | "Completed",
            )
          }
          className="border p-2 rounded"
        >
          <option value="All">All</option>
          <option value="Todo">Todo</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        <Button onClick={() => setSortAsc(!sortAsc)}>
          Sort by Date {sortAsc ? "↑" : "↓"}
        </Button>
      </div>

      <div className="space-y-3">
        {filteredTasks.map((task) => (
          <div key={task.id} className="p-4 border rounded">
            <h3 className="font-bold">{task.title}</h3>
            <p>{task.description}</p>
            <p>Status: {task.status}</p>
            <p>Due: {task.dueDate}</p>

            <div className="flex gap-2 mt-2">
              <Button size="sm" onClick={() => setEditTask(task)}>
                Edit
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => deleteTask(task.id)}
              >
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
