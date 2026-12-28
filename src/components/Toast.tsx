import React, { useEffect, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';

interface ToastProps {
  message: string;
  onUndo: () => void;
  onDismiss: () => void;
}

const VISIBLE_MS = 7000;

/** Mount with a new `key` per event so the timer restarts. */
export const Toast: React.FC<ToastProps> = ({ message, onUndo, onDismiss }) => {
  const { t } = useLanguage();
  const [isHeld, setIsHeld] = useState(false);

  useEffect(() => {
    if (isHeld) return;
    const timer = setTimeout(onDismiss, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [isHeld]);

  return (
    <div
      onMouseEnter={() => setIsHeld(true)}
      onMouseLeave={() => setIsHeld(false)}
      onFocus={() => setIsHeld(true)}
      onBlur={() => setIsHeld(false)}
      className="reveal pointer-events-auto flex max-w-full items-center gap-2 rounded-xl bg-ink py-1 pr-1 pl-4 text-white shadow-[0_8px_24px_-6px_oklch(0.22_0.008_260/0.45)]"
    >
      <span className="min-w-0 truncate text-[0.9375rem]">{message}</span>
      <button
        type="button"
        onClick={onUndo}
        className="btn text-shell hover:bg-white/10 focus-visible:outline-shell"
      >
        {t.undo}
      </button>
    </div>
  );
};
