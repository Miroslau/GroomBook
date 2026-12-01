import { format } from 'date-fns';

export const formatMinutesToTime = (totalMinutes: number): string => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
};

export const normalizeSlotTime = (slotTime?: string, slotHour?: number): string => {
  if (slotTime) {
    return slotTime;
  }

  if (typeof slotHour === 'number') {
    return `${slotHour.toString().padStart(2, '0')}:00`;
  }

  return '00:00';
};

export const buildAppointmentDocId = (dateStr: string, slotTime: string): string => {
  return `${dateStr}_${slotTime.replace(':', '-')}`;
};

export const getErrorMessage = (
  error: unknown,
  fallback = 'Произошла неизвестная ошибка'
): string => {
  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
};

export const parseTimeToMinutes = (timeSlot: string): number => {
  const [h, m] = timeSlot.split(':');
  const hours = Number(h);
  const minutes = Number(m);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return 0;
  }

  return hours * 60 + minutes;
};

export const getTodayDateStr = (now: Date = new Date()): string => {
  return format(now, 'yyyy-MM-dd');
};

export const isPastDate = (dateStr: string, now: Date = new Date()): boolean => {
  return dateStr < getTodayDateStr(now);
};

export const isPastSlot = (dateStr: string, slotTime: string, now: Date = new Date()): boolean => {
  const todayStr = getTodayDateStr(now);

  if (dateStr < todayStr) {
    return true;
  }

  if (dateStr > todayStr) {
    return false;
  }

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return parseTimeToMinutes(slotTime) < currentMinutes;
};
