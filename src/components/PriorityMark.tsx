import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Priority } from '../types/task';

const LEVEL: Record<Priority, number> = { low: 1, medium: 2, high: 3 };
const COLOR: Record<Priority, string> = {
  low: 'text-low',
  medium: 'text-medium',
  high: 'text-high',
};

/** Three bars: how many are filled carries the level, colour only reinforces it. */
export const PriorityMark: React.FC<{ priority: Priority; label?: boolean }> = ({
  priority,
  label = false,
}) => {
  const { t } = useLanguage();

  return (
    <span className={`inline-flex shrink-0 ${COLOR[priority]}`}>
      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x={1 + i * 5}
            y={10 - i * 4}
            width="3.5"
            height={5 + i * 4}
            rx="1"
            opacity={i < LEVEL[priority] ? 1 : 0.22}
          />
        ))}
      </svg>
      {label && <span className="sr-only">{t.priority.describe(t.priority[priority])}</span>}
    </span>
  );
};
