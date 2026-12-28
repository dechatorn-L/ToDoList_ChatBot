import React, { useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { useFocusLeave } from '../hooks/useFocusLeave';
import { Task } from '../types/task';
import { formatDueDate, isOverdue } from '../utils/date';
import { Icon } from './Icon';
import { PriorityMark } from './PriorityMark';
import { TaskOptions } from './TaskOptions';

export type TaskUpdates = Partial<Pick<Task, 'title' | 'priority' | 'dueDate'>>;

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, updates: TaskUpdates) => void;
  /** Hidden where the group heading already says it. */
  showDate?: boolean;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggle,
  onDelete,
  onEdit,
  showDate = true,
}) => {
  const { language, t } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <TaskEditor
        task={task}
        onSave={(updates) => {
          setIsEditing(false);
          if (updates) onEdit(task.id, updates);
        }}
        onDelete={() => onDelete(task.id)}
      />
    );
  }

  const overdue = isOverdue(task.dueDate, task.completed);

  return (
    <li className="group relative flex items-start border-b border-line">
      <button
        type="button"
        role="checkbox"
        aria-checked={task.completed}
        aria-label={
          task.completed ? t.tasks.markIncomplete(task.title) : t.tasks.markComplete(task.title)
        }
        onClick={() => onToggle(task.id)}
        className="group/check -ml-2.5 flex h-13 w-11 shrink-0 items-center justify-center rounded-lg"
      >
        <span
          className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors duration-150 ${
            task.completed
              ? 'border-day bg-day text-white'
              : 'border-field text-transparent group-hover/check:border-day group-hover/check:bg-shell group-hover/check:text-day'
          }`}
        >
          <Icon name="check" className="h-4 w-4" />
        </span>
      </button>

      <button
        type="button"
        onClick={() => setIsEditing(true)}
        className="flex min-h-13 min-w-0 flex-1 items-center gap-x-4 rounded-lg py-3 pr-1 pl-1 text-left"
      >
        <span
          className={`min-w-0 flex-1 text-[1.0625rem] wrap-anywhere ${
            task.completed ? 'text-soft line-through decoration-field' : 'text-ink'
          }`}
        >
          {task.title}
        </span>
        <span className="flex shrink-0 items-center gap-3">
          {showDate && task.dueDate && (
            <span
              className={`text-[0.9375rem] tabular-nums ${
                overdue ? 'font-medium text-late' : 'text-soft'
              }`}
            >
              {formatDueDate(task.dueDate, language)}
            </span>
          )}
          {!task.completed && <PriorityMark priority={task.priority} label />}
        </span>
      </button>

      {/* A shortcut in the margin for pointers; every screen can also delete from the editor. */}
      <button
        type="button"
        onClick={() => onDelete(task.id)}
        aria-label={t.tasks.deleteTask(task.title)}
        className="icon-btn absolute top-1 left-full hidden text-soft opacity-0 group-hover:opacity-100 hover:bg-late-tint hover:text-late focus-visible:opacity-100 lg:pointer-fine:inline-flex"
      >
        <Icon name="trash" />
      </button>
    </li>
  );
};

interface TaskEditorProps {
  task: Task;
  /** Called with the changes, or null when the edit was cancelled. */
  onSave: (updates: TaskUpdates | null) => void;
  onDelete: () => void;
}

const TaskEditor: React.FC<TaskEditorProps> = ({ task, onSave, onDelete }) => {
  const { t } = useLanguage();
  const [title, setTitle] = useState(task.title);
  const [dueDate, setDueDate] = useState(task.dueDate ?? '');
  const [priority, setPriority] = useState(task.priority);
  const isClosed = useRef(false);

  // Blur settles after the click that caused it, so it can follow Save or Delete; first one wins.
  const close = (updates: TaskUpdates | null) => {
    if (isClosed.current) return;
    isClosed.current = true;
    onSave(updates);
  };

  const save = () =>
    close({ title: title.trim() || task.title, dueDate: dueDate || undefined, priority });
  const handleBlur = useFocusLeave(save);

  return (
    <li
      tabIndex={-1}
      onBlur={handleBlur}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          close(null);
        }
      }}
      className="reveal my-2 rounded-2xl border border-day bg-white px-4 pt-2 pb-3 focus:outline-none"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <input
          type="text"
          aria-label={t.tasks.title}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
          className="w-full bg-transparent py-2 text-[1.0625rem] text-ink outline-none"
        />
        <div className="sm:-ml-3">
          <TaskOptions
            dueDate={dueDate}
            priority={priority}
            onDueDateChange={setDueDate}
            onPriorityChange={setPriority}
          />
        </div>
        <div className="mt-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              isClosed.current = true;
              onDelete();
            }}
            className="btn -ml-4 text-late hover:bg-late-tint"
          >
            <Icon name="trash" />
            {t.delete}
          </button>
          <button type="submit" className="btn-primary">
            {t.save}
          </button>
        </div>
      </form>
    </li>
  );
};
