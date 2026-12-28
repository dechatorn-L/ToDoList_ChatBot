import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Priority } from '../types/task';
import { addDays, formatDueDate, getTodayString } from '../utils/date';
import { Icon } from './Icon';
import { PriorityMark } from './PriorityMark';

interface TaskOptionsProps {
  dueDate: string;
  priority: Priority;
  onDueDateChange: (value: string) => void;
  onPriorityChange: (value: Priority) => void;
}

/** Due date and priority controls, shared by the add form and the task editor. */
export const TaskOptions: React.FC<TaskOptionsProps> = ({
  dueDate,
  priority,
  onDueDateChange,
  onPriorityChange,
}) => {
  const { language, t } = useLanguage();
  const today = getTodayString();
  const quickDates = [
    { label: t.dates.today, value: today },
    { label: t.dates.tomorrow, value: addDays(today, 1) },
  ];
  const isCustomDate = dueDate !== '' && !quickDates.some((d) => d.value === dueDate);

  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1">
      <div role="group" aria-label={t.dates.label} className="-ml-3 flex flex-wrap items-center sm:ml-0">
        {quickDates.map((date) => (
          <button
            key={date.label}
            type="button"
            className="chip"
            aria-pressed={dueDate === date.value}
            onClick={() => onDueDateChange(dueDate === date.value ? '' : date.value)}
          >
            {date.label}
          </button>
        ))}
        {/* The native date input covers the chip, so a click opens the platform picker. */}
        <span
          className={`chip relative has-focus-visible:outline-2 has-focus-visible:outline-day ${
            isCustomDate ? 'bg-tint font-medium text-day' : ''
          }`}
        >
          <Icon name="calendar" className="h-4 w-4" />
          {isCustomDate ? formatDueDate(dueDate, language) : t.dates.pick}
          <input
            type="date"
            aria-label={t.dates.pickLabel}
            value={dueDate}
            onChange={(e) => onDueDateChange(e.target.value)}
            onClick={(e) => e.currentTarget.showPicker?.()}
            className="absolute inset-0 h-full w-full opacity-0"
          />
        </span>
        {isCustomDate && (
          <button
            type="button"
            aria-label={t.dates.remove}
            onClick={() => onDueDateChange('')}
            className="icon-btn h-10 w-10 text-soft hover:bg-wash hover:text-ink"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        )}
      </div>

      <div role="group" aria-label={t.priority.label} className="-ml-3 flex items-center sm:ml-0">
        {(['low', 'medium', 'high'] as Priority[]).map((p) => (
          <button
            key={p}
            type="button"
            className="chip"
            aria-pressed={priority === p}
            onClick={() => onPriorityChange(p)}
          >
            <PriorityMark priority={p} />
            {t.priority[p]}
          </button>
        ))}
      </div>
    </div>
  );
};
