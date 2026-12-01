import { useEffect, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';

const DEFAULT_REFRESH_MS = 30_000;

export const useCurrentTime = (intervalMs: number = DEFAULT_REFRESH_MS): Date => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const intervalId = setInterval(() => {
      setNow(new Date());
    }, intervalMs);

    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        setNow(new Date());
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      clearInterval(intervalId);
      subscription.remove();
    };
  }, [intervalMs]);

  return now;
};
