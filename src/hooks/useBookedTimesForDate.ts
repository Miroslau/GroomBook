import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../utils/firebaseConfig';
import { normalizeSlotTime } from '../utils/timeUtils';

interface UseBookedTimesResult {
  bookedTimes: Set<string>;
  isLoading: boolean;
}

export const useBookedTimesForDate = (
  uid: string | undefined,
  dateStr: string
): UseBookedTimesResult => {
  const [bookedTimes, setBookedTimes] = useState<Set<string>>(() => new Set());
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!uid || !dateStr) {
      setBookedTimes(new Set());
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const appointmentsRef = collection(db, 'users', uid, 'appointments');
    const q = query(appointmentsRef, where('date', '==', dateStr));

    return onSnapshot(
      q,
      (snapshot) => {
        const nextSet = new Set<string>();
        snapshot.forEach((doc) => {
          const data = doc.data();
          nextSet.add(normalizeSlotTime(data.slotTime, data.slotHour));
        });
        setBookedTimes(nextSet);
        setIsLoading(false);
      },
      (error) => {
        console.error('Booked times fetch error:', error);
        setIsLoading(false);
      }
    );
  }, [dateStr, uid]);

  return { bookedTimes, isLoading };
};
