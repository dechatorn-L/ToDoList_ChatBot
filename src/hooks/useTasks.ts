import { useState, useEffect, useRef } from 'react';
import { Task, Priority } from '../types/task';

export type { Task, Priority };

const STORAGE_KEY = 'todolist_tasks';

function parseTasks(stored: string | null): Task[] {
  try {
    const parsed = JSON.parse(stored ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readTasks(): Task[] {
  try {
    return parseTasks(localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

export function useTasks() {
  const [tasks, renderTasks] = useState<Task[]>(readTasks);

  // Always the newest list, even between renders: the companion runs several
  // actions in a row, and its reply can arrive long after it was asked.
  const latest = useRef(tasks);
  const setTasks = (update: (prev: Task[]) => Task[]) => {
    latest.current = update(latest.current);
    renderTasks(latest.current);
  };
  const getTasks = () => latest.current;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore write errors (e.g. storage full)
    }
  }, [tasks]);

  // Follow changes made in another tab, which would otherwise be overwritten here.
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setTasks(() => parseTasks(e.newValue));
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const addTask = (title: string, priority: Priority = 'medium', dueDate?: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;

    const newTask: Task = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: trimmed,
      completed: false,
      priority,
      dueDate,
      createdAt: Date.now(),
    };

    setTasks((prev) => [newTask, ...prev]);
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    );
  };

  const setCompleted = (id: string, completed: boolean) => {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, completed } : task)));
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const editTask = (
    id: string,
    updates: Partial<Pick<Task, 'title' | 'priority' | 'dueDate'>>
  ) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, ...updates } : task))
    );
  };

  const clearCompleted = () => {
    setTasks((prev) => prev.filter((task) => !task.completed));
  };

  /** Puts removed tasks back in their original (newest first) position. */
  const restoreTasks = (removed: Task[]) => {
    setTasks((prev) => {
      const present = new Set(prev.map((task) => task.id));
      const missing = removed.filter((task) => !present.has(task.id));
      return [...prev, ...missing].sort((a, b) => b.createdAt - a.createdAt);
    });
  };

  return {
    tasks,
    getTasks,
    addTask,
    toggleTask,
    setCompleted,
    deleteTask,
    editTask,
    clearCompleted,
    restoreTasks,
  };
}
