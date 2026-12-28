import React, { createContext, useContext, useLayoutEffect, useState } from 'react';
import { Language, Messages, MESSAGES } from './messages';

const STORAGE_KEY = 'todolist_language';

/** The saved choice, or the browser's language on a first visit. */
function loadLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'th' || saved === 'en') return saved;
  } catch {
    // Storage is unavailable; fall back to the browser's language.
  }
  return navigator.language.toLowerCase().startsWith('th') ? 'th' : 'en';
}

interface LanguageValue {
  language: Language;
  t: Messages;
  toggleLanguage: () => void;
}

const LanguageContext = createContext<LanguageValue>({
  language: 'en',
  t: MESSAGES.en,
  toggleLanguage: () => {},
});

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(loadLanguage);

  // Lets the browser pick Thai line breaking, and screen readers the right voice.
  useLayoutEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const toggleLanguage = () => {
    const next = language === 'th' ? 'en' : 'th';
    setLanguage(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The choice still applies until the page is closed.
    }
  };

  return (
    <LanguageContext.Provider value={{ language, t: MESSAGES[language], toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};
