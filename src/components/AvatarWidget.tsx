import React from 'react';
import { AvatarMood } from '../hooks/useAvatarState';
import { useLanguage } from '../i18n/LanguageContext';
import { Messages } from '../i18n/messages';
import { AvatarCharacter } from '../utils/aiSettings';
import { Mascot } from './Mascot';

export interface AvatarWidgetProps {
  mood: AvatarMood;
  character?: AvatarCharacter;
  onClick?: () => void;
  onWakeUp?: () => void;
}

/** Nothing to say in the neutral mood: the companion only speaks up when something happened. */
const getMoodLine = (
  mood: AvatarMood,
  character: AvatarCharacter,
  { mascot }: Messages
): string | null => {
  switch (mood) {
    case 'idle_sleep':
      return mascot.sleeping;
    case 'idle_lounge':
      return mascot.lounging(mascot.names[character]);
    case 'celebrating':
      return mascot.celebrating;
    case 'alert_overdue':
      return mascot.overdue;
    case 'thinking':
      return mascot.thinking;
    case 'talking':
      return mascot.talking;
    default:
      return null;
  }
};

/** The companion peeks over the bar that opens the chat. Compact in the phone header. */
export const AvatarWidget: React.FC<AvatarWidgetProps> = ({
  mood,
  character = 'robot',
  onClick,
  onWakeUp,
}) => {
  const { t } = useLanguage();
  const line = getMoodLine(mood, character, t);

  return (
    <button
      type="button"
      aria-label={t.mascot.open}
      onMouseEnter={onWakeUp}
      onClick={() => {
        onWakeUp?.();
        onClick?.();
      }}
      className="group flex shrink-0 flex-col items-center rounded-xl text-day lg:w-full lg:items-start"
    >
      <span className="relative flex items-end lg:ml-5">
        <Mascot
          character={character}
          mood={mood}
          className="h-10 w-auto transition-transform duration-200 ease-out group-hover:-translate-y-0.5 lg:h-28 lg:group-hover:-translate-y-1"
        />
        {mood === 'idle_sleep' && (
          <span className="absolute -top-2 left-full hidden -translate-x-3 font-semibold lg:block">
            Zzz
          </span>
        )}
        {mood === 'celebrating' && (
          <svg
            data-testid="mascot-sparkle"
            viewBox="0 0 24 24"
            className="reveal absolute -top-1 -left-4 hidden h-8 w-8 lg:block"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M10 4Q11 11 17 12Q11 13 10 20Q9 13 3 12Q9 11 10 4Z" />
            <path d="M19 2Q19.5 5 22 5.5Q19.5 6 19 9Q18.5 6 16 5.5Q18.5 5 19 2Z" />
          </svg>
        )}
        {line && (
          <span className="reveal mb-6 ml-4 hidden max-w-40 text-left font-medium text-balance lg:block">
            {line}
          </span>
        )}
      </span>

      <span className="relative flex min-h-7 w-full items-center justify-center rounded-lg bg-white px-3 text-sm font-medium transition-colors duration-150 group-hover:bg-tint lg:min-h-13 lg:justify-start lg:rounded-xl lg:px-4 lg:text-base">
        <span className="lg:hidden">{t.mascot.ask}</span>
        <span className="hidden lg:inline">{t.mascot.askLong}</span>
      </span>
    </button>
  );
};
