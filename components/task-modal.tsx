"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Task, TaskStatus } from "@/types/task";

interface Props {
  onSave: (task: Task) => void;
  existing?: Task | null;
}

export default function TaskModal({ onSave, existing }: Props) {
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("Todo");
  const [dueDate, setDueDate] = useState("");
  useEffect(() => {
    if (!existing) return;

    setTitle(existing.title);
    setDescription(existing.description);
    setStatus(existing.status);
    setDueDate(existing.dueDate);
    setOpen(true);
  }, [existing]);

  const handleSave = () => {
    if (!title) return;

    const task: Task = {
      id: existing?.id || Date.now().toString(),
      title,
      description,
      status,
      dueDate,
    };

    onSave(task);
    setOpen(false);

    setTitle("");
    setDescription("");
    setStatus("Todo");
    setDueDate("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Add Task</Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>{existing ? "Edit Task" : "New Task"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <Input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <Input
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <Input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />

          <Select
            value={status}
            onValueChange={(v: TaskStatus) => setStatus(v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todo">Todo</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={handleSave} className="w-full">
            Save Task
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
