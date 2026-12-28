import { useEffect, useState } from 'react';
import { getTodayString } from '../utils/date';

/** Today's date, kept current when the tab stays open past midnight. */
export function useToday(): string {
  const [today, setToday] = useState(getTodayString);

  useEffect(() => {
    const refresh = () => setToday(getTodayString());
    const timer = setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return today;
}
