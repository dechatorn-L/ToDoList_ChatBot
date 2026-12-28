import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';

export type TaskFilter = 'all' | 'active' | 'completed';

interface TaskFilterBarProps {
  currentFilter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
  counts: Record<TaskFilter, number>;
}

const FILTERS: TaskFilter[] = ['all', 'active', 'completed'];

export const TaskFilterBar: React.FC<TaskFilterBarProps> = ({
  currentFilter,
  onFilterChange,
  counts,
}) => {
  const { t } = useLanguage();

  return (
    <div role="group" aria-label={t.filters.label} className="-ml-3 flex items-center gap-1">
      {FILTERS.map((id) => (
        <button
          key={id}
          type="button"
          className="chip"
          aria-pressed={currentFilter === id}
          onClick={() => onFilterChange(id)}
        >
          {t.filters[id]}
          <span className="tabular-nums">{counts[id]}</span>
        </button>
      ))}
    </div>
  );
};
