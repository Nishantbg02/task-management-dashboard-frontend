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
  const [darkMode, setDarkMode] = useState(false);

  const [editTask, setEditTask] = useState<Task | null>(null);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "All" | "Todo" | "In Progress" | "Completed"
  >("All");

  const [sortAsc, setSortAsc] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const [tasksPerPage, setTasksPerPage] = useState(5);

  useEffect(() => {
    setMounted(true);

    const savedTasks = localStorage.getItem("tasks");
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }

    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
      setDarkMode(true);
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks, mounted]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterStatus, tasksPerPage]);

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.toggle("dark");
    setDarkMode(isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  };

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

  const totalTasks = filteredTasks.length;

  const indexOfLastTask = currentPage * tasksPerPage;
  const indexOfFirstTask = indexOfLastTask - tasksPerPage;

  const paginatedTasks = filteredTasks.slice(indexOfFirstTask, indexOfLastTask);

  const totalPages = Math.ceil(totalTasks / tasksPerPage);

  if (!mounted) return null;

  return (
    <div className="p-6 min-h-screen bg-background text-foreground transition-colors">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">Task Dashboard</h1>

        <div className="flex gap-2">
          <TaskModal onSave={saveTask} existing={editTask} />

          <Button onClick={toggleTheme}>
            {darkMode ? "Light Mode" : "Dark Mode"}
          </Button>

          <Button onClick={logout}>Logout</Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mb-6 items-center">
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded bg-background"
        />

        <select
          value={filterStatus}
          onChange={(e) =>
            setFilterStatus(
              e.target.value as "All" | "Todo" | "In Progress" | "Completed",
            )
          }
          className="border p-2 rounded bg-background"
        >
          <option value="All">All</option>
          <option value="Todo">Todo</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        <Button onClick={() => setSortAsc(!sortAsc)}>
          Sort by Date {sortAsc ? "↑" : "↓"}
        </Button>

        {/* Page size selector */}
        <select
          value={tasksPerPage}
          onChange={(e) => setTasksPerPage(Number(e.target.value))}
          className="border p-2 rounded bg-background"
        >
          <option value={5}>5 per page</option>
          <option value={10}>10 per page</option>
          <option value={20}>20 per page</option>
        </select>
      </div>

      <div className="space-y-3">
        {paginatedTasks.map((task) => (
          <div
            key={task.id}
            className="p-4 border rounded bg-card text-card-foreground"
          >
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

      {/* Showing count */}
      {totalTasks > 0 && (
        <p className="text-sm text-muted-foreground mt-4 text-center">
          Showing {indexOfFirstTask + 1}–{Math.min(indexOfLastTask, totalTasks)}{" "}
          of {totalTasks} tasks
        </p>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <Button
            size="sm"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
          >
            Prev
          </Button>

          {Array.from({ length: totalPages }, (_, i) => (
            <Button
              key={i}
              size="sm"
              variant={currentPage === i + 1 ? "default" : "outline"}
              onClick={() => setCurrentPage(i + 1)}
            >
              {i + 1}
            </Button>
          ))}

          <Button
            size="sm"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
