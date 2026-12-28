import React, { useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { useFocusLeave } from '../hooks/useFocusLeave';
import { Priority } from '../types/task';
import { Icon } from './Icon';
import { TaskOptions } from './TaskOptions';

interface TaskInputProps {
  onAddTask: (title: string, priority: Priority, dueDate?: string) => void;
}

export const TaskInput: React.FC<TaskInputProps> = ({ onAddTask }) => {
  const { t } = useLanguage();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [hasFocus, setHasFocus] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const handleBlur = useFocusLeave(() => setHasFocus(false));

  // Options stay out of sight until someone is actually adding a task.
  const isExpanded = hasFocus || title.trim() !== '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask(title.trim(), priority, dueDate || undefined);
    setTitle('');
    setPriority('medium');
    setDueDate('');
    inputRef.current?.focus();
  };

  return (
    <form
      onSubmit={handleSubmit}
      tabIndex={-1}
      onFocus={() => setHasFocus(true)}
      onBlur={handleBlur}
      className="rounded-2xl border border-field bg-white transition-colors duration-150 focus-within:border-day focus:outline-none"
    >
      <label className="flex min-h-14 cursor-text items-center gap-3 px-4">
        <Icon name="plus" className="h-5 w-5 text-day" />
        <span className="sr-only">{t.tasks.newTask}</span>
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t.tasks.placeholder}
          enterKeyHint="done"
          className="min-w-0 flex-1 bg-transparent py-3 text-lg text-ink outline-none placeholder:text-soft"
        />
      </label>

      {isExpanded && (
        <div className="reveal flex flex-wrap items-end justify-between gap-x-2 gap-y-3 px-4 pb-3 sm:pl-1">
          <TaskOptions
            dueDate={dueDate}
            priority={priority}
            onDueDateChange={setDueDate}
            onPriorityChange={setPriority}
          />
          <button type="submit" disabled={!title.trim()} className="btn-primary ml-auto">
            {t.tasks.add}
          </button>
        </div>
      )}
    </form>
  );
};
