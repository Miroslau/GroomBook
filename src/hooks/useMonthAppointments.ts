import { useAppSelector } from '../store/store';
import { useEffect, useMemo, useState } from 'react';
import { addMonths, endOfMonth, format, startOfMonth, subMonths } from 'date-fns';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../utils/firebaseConfig';

interface UseMonthAppointmentsResult {
  appointmentsCountMap: Record<string, number>;
  currentMonthTotal: number;
  isLoading: boolean;
}

export const useMonthAppointments = (anchorMonth: Date): UseMonthAppointmentsResult => {
  const uid = useAppSelector((state) => state.auth.user?.uid);
  const [appointmentsCountMap, setAppointmentsCountMap] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const rangeStartStr = useMemo(
    () => format(startOfMonth(subMonths(anchorMonth, 1)), 'yyyy-MM-dd'),
    [anchorMonth]
  );

  const rangeEndStr = useMemo(
    () => format(endOfMonth(addMonths(anchorMonth, 1)), 'yyyy-MM-dd'),
    [anchorMonth]
  );

  const currentMonthPrefix = useMemo(() => format(anchorMonth, 'yyyy-MM'), [anchorMonth]);

  const currentMonthTotal = useMemo(() => {
    let total = 0;

    for (const [dateStr, count] of Object.entries(appointmentsCountMap)) {
      if (dateStr.startsWith(currentMonthPrefix)) {
        total += count;
      }
    }

    return total;
  }, [appointmentsCountMap, currentMonthPrefix]);

  useEffect(() => {
    if (!uid) {
      setAppointmentsCountMap({});
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const appointmentsRef = collection(db, 'users', uid, 'appointments');
    const q = query(
      appointmentsRef,
      where('date', '>=', rangeStartStr),
      where('date', '<=', rangeEndStr)
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const counts: Record<string, number> = {};

        snapshot.forEach((docSnap) => {
          const dateVal = docSnap.data().date;

          if (typeof dateVal === 'string') {
            counts[dateVal] = (counts[dateVal] ?? 0) + 1;
          }
        });

        setAppointmentsCountMap(counts);
        setIsLoading(false);
      },
      (error) => {
        console.error('Month appointments subscription error:', error);
        setIsLoading(false);
      }
    );
  }, [rangeEndStr, rangeStartStr, uid]);

  return {
    appointmentsCountMap,
    currentMonthTotal,
    isLoading,
  };
};
