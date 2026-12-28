import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Task } from '../types/task';
import { groupTasks, TaskGroup } from '../utils/groupTasks';
import { Icon } from './Icon';
import { TaskFilter } from './TaskFilterBar';
import { TaskItem, TaskUpdates } from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  filter: TaskFilter;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, updates: TaskUpdates) => void;
  onClearCompleted: () => void;
}

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  filter,
  onToggle,
  onDelete,
  onEdit,
  onClearCompleted,
}) => {
  const { t } = useLanguage();
  const [showCompleted, setShowCompleted] = useState(false);

  const groups = groupTasks(tasks).filter(({ id }) =>
    filter === 'all' ? true : filter === 'completed' ? id === 'completed' : id !== 'completed'
  );

  if (groups.length === 0) {
    return (
      <div className="py-14">
        <p className="text-xl font-semibold text-ink">{t.empty[filter].title}</p>
        <p className="mt-1 text-soft">{t.empty[filter].hint}</p>
      </div>
    );
  }

  const renderRows = (group: TaskGroup) => (
    <ul>
      {group.tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          showDate={group.id === 'overdue' || group.id === 'upcoming'}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </ul>
  );

  return (
    <div className="space-y-9">
      {groups.map((group) => {
        if (group.id !== 'completed') {
          return (
            <section key={group.id} aria-labelledby={`group-${group.id}`}>
              <h2
                id={`group-${group.id}`}
                className={`pb-1 text-lg font-semibold ${
                  group.id === 'overdue' ? 'text-late' : 'text-ink'
                }`}
              >
                {t.groups[group.id]}
              </h2>
              {renderRows(group)}
            </section>
          );
        }

        const isOpen = showCompleted || filter === 'completed';
        return (
          <section key={group.id} aria-labelledby="group-completed">
            <div className="flex items-center justify-between">
              <h2 id="group-completed" className="text-lg font-semibold text-soft">
                {filter === 'completed' ? (
                  t.groups[group.id]
                ) : (
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setShowCompleted((prev) => !prev)}
                    className="-ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-lg pr-2 hover:text-ink"
                  >
                    <Icon
                      name="chevron"
                      className={`h-5 w-5 transition-transform duration-150 ${isOpen ? 'rotate-90' : ''}`}
                    />
                    {t.groups[group.id]}
                    <span className="font-normal tabular-nums">{group.tasks.length}</span>
                  </button>
                )}
              </h2>
              {isOpen && (
                <button type="button" onClick={onClearCompleted} className="btn-quiet -mr-3 px-3">
                  {t.tasks.clearCompleted}
                </button>
              )}
            </div>
            {isOpen && renderRows(group)}
          </section>
        );
      })}
    </div>
  );
};
