import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { LOCALES, Messages } from '../i18n/messages';
import { parseDate } from '../utils/date';
import { Icon } from './Icon';

interface HeaderProps {
  today: string;
  activeCount: number;
  overdueCount: number;
  todayCount: number;
  onOpenSettings: () => void;
  children?: React.ReactNode;
}

const summarise = (
  { header }: Messages,
  active: number,
  overdue: number,
  today: number
): string => {
  if (active === 0) return header.allDone;
  if (overdue === 0 && today === 0) return header.noneDueToday(active);
  return [overdue > 0 && header.overdue(overdue), today > 0 && header.dueToday(today)]
    .filter(Boolean)
    .join(', ');
};

/** Side panel on wide screens, sticky top band on small ones, in the colour of the day. */
export const Header: React.FC<HeaderProps> = ({
  today,
  activeCount,
  overdueCount,
  todayCount,
  onOpenSettings,
  children,
}) => {
  const { language, t, toggleLanguage } = useLanguage();
  const date = parseDate(today);
  const locale = LOCALES[language];

  // Both sit together in the panel's top row, and beside the companion on phones.
  const controls = (
    <>
      <button
        type="button"
        onClick={toggleLanguage}
        aria-label={t.switchLanguage}
        lang={language === 'th' ? 'en' : 'th'}
        className="icon-btn text-[0.9375rem] font-semibold hover:bg-dayline"
      >
        {language === 'th' ? 'EN' : 'ไทย'}
      </button>
      <button
        type="button"
        onClick={onOpenSettings}
        aria-label={t.settings}
        className="icon-btn hover:bg-dayline"
      >
        <Icon name="settings" />
      </button>
    </>
  );

  return (
    <header className="mx-auto flex w-full max-w-3xl items-end gap-2 px-5 pt-3 text-day sm:px-8 lg:h-full lg:max-w-none lg:flex-col lg:items-stretch lg:gap-0 lg:p-8">
      <div className="hidden items-center justify-between lg:flex">
        <p className="text-lg font-semibold">Todolist</p>
        <div className="-mr-2.5 flex">{controls}</div>
      </div>

      <div className="min-w-0 flex-1 pb-3 lg:mt-16 lg:pb-0">
        {/* Thai stacks marks above the letters and is not tracked, so it needs the taller line. */}
        <h1
          className={`text-2xl leading-tight font-semibold lg:text-[3.25rem] ${
            language === 'en' ? 'tracking-[-0.02em] lg:tracking-[-0.035em]' : ''
          }`}
        >
          {date.toLocaleDateString(locale, { weekday: 'long' })}
        </h1>
        <p className="hidden text-lg lg:mt-1 lg:block">
          {date.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
        <p className="text-[0.9375rem] leading-snug font-medium text-balance lg:mt-8 lg:text-xl">
          {summarise(t, activeCount, overdueCount, todayCount)}
        </p>
      </div>

      <div className="flex pb-3 lg:hidden">{controls}</div>
      <div className="pb-3 lg:pb-0">{children}</div>
    </header>
  );
};
