import { Language, LOCALES, MESSAGES } from '../i18n/messages';

function toDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** True for a real calendar day written as YYYY-MM-DD. */
export function isValidDate(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    toDateString(parseDate(value)) === value
  );
}

export function getTodayString(): string {
  return toDateString(new Date());
}

export function addDays(value: string, days: number): string {
  const date = parseDate(value);
  date.setDate(date.getDate() + days);
  return toDateString(date);
}

export function isOverdue(dueDate?: string, completed?: boolean): boolean {
  if (!dueDate || completed) return false;
  return dueDate < getTodayString();
}

/** Nearby dates read as words; the year only appears when the date is over six months away. */
export function formatDueDate(dueDate?: string, language: Language = 'en'): string {
  if (!dueDate) return '';
  const today = getTodayString();
  const { dates } = MESSAGES[language];
  if (dueDate === today) return dates.today;
  if (dueDate === addDays(today, 1)) return dates.tomorrow;
  if (dueDate === addDays(today, -1)) return dates.yesterday;

  const date = parseDate(dueDate);
  if (dueDate > today && dueDate < addDays(today, 7)) {
    return date.toLocaleDateString(LOCALES[language], { weekday: 'long' });
  }
  const isNear = dueDate > addDays(today, -180) && dueDate < addDays(today, 180);
  return date.toLocaleDateString(LOCALES[language], {
    month: 'short',
    day: 'numeric',
    year: isNear ? undefined : 'numeric',
  });
}
