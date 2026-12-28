import { describe, it, expect } from 'vitest';
import { groupTasks } from './groupTasks';
import { Task } from '../types/task';

const task = (id: string, overrides: Partial<Task> = {}): Task => ({
  id,
  title: id,
  completed: false,
  priority: 'medium',
  createdAt: 0,
  ...overrides,
});

describe('groupTasks', () => {
  const today = '2026-05-10';

  it('places tasks by due date and drops empty groups', () => {
    const groups = groupTasks(
      [
        task('later', { dueDate: '2026-05-20' }),
        task('late', { dueDate: '2026-05-01' }),
        task('now', { dueDate: today }),
        task('whenever'),
      ],
      today
    );
    expect(groups.map((g) => [g.id, g.tasks.map((t) => t.id)])).toEqual([
      ['overdue', ['late']],
      ['today', ['now']],
      ['upcoming', ['later']],
      ['someday', ['whenever']],
    ]);
  });

  it('keeps finished tasks out of overdue', () => {
    const groups = groupTasks([task('done', { dueDate: '2026-05-01', completed: true })], today);
    expect(groups.map((g) => g.id)).toEqual(['completed']);
  });

  it('sorts by date, then priority', () => {
    const groups = groupTasks(
      [
        task('b-low', { dueDate: '2026-05-12', priority: 'low' }),
        task('c', { dueDate: '2026-05-13', priority: 'high' }),
        task('b-high', { dueDate: '2026-05-12', priority: 'high' }),
      ],
      today
    );
    expect(groups[0].tasks.map((t) => t.id)).toEqual(['b-high', 'b-low', 'c']);
  });
});
