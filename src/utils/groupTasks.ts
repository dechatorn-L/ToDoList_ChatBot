import { Task, Priority } from '../types/task';
import { getTodayString } from './date';

export type TaskGroupId = 'overdue' | 'today' | 'upcoming' | 'someday' | 'completed';

export interface TaskGroup {
  id: TaskGroupId;
  tasks: Task[];
}

const GROUP_ORDER: TaskGroupId[] = ['overdue', 'today', 'upcoming', 'someday', 'completed'];

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

function groupOf(task: Task, today: string): TaskGroupId {
  if (task.completed) return 'completed';
  if (!task.dueDate) return 'someday';
  if (task.dueDate < today) return 'overdue';
  return task.dueDate === today ? 'today' : 'upcoming';
}

/** Groups by when a task is due; inside a group, earliest date then highest priority first. */
export function groupTasks(tasks: Task[], today: string = getTodayString()): TaskGroup[] {
  return GROUP_ORDER
    .map((id) => {
      const members = tasks.filter((task) => groupOf(task, today) === id);
      if (id !== 'completed') {
        members.sort(
          (a, b) =>
            (a.dueDate ?? '').localeCompare(b.dueDate ?? '') ||
            PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
        );
      }
      return { id, tasks: members };
    })
    .filter((group) => group.tasks.length > 0);
}
