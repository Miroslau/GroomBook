import { FirestoreAppointment } from '../../types/FirestoreAppointment';
import { FC, useCallback, useMemo, useState } from 'react';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { View, StyleSheet, Text, ActivityIndicator } from 'react-native';
import { DARK_THEME } from '../../constants/theme';
import { PressableButton } from '../Button/Button';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import {
  addDays,
  addMonths,
  format,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { ru } from 'date-fns/locale';
import { DayCell } from './DayCell';
import { useBookedTimesForDate } from '../../hooks/useBookedTimesForDate';
import { TimeSlotChip } from './TimeSlotChip';
import {
  formatMinutesToTime,
  getTodayDateStr,
  isPastDate,
  isPastSlot,
} from '../../utils/timeUtils';
import { useCurrentTime } from '../../hooks/useCurrentTime';

interface RescheduleAppointmentProps {
  uid: string;
  appointment: FirestoreAppointment;
  startHour?: number;
  endHour?: number;
  stepMinutes?: number;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  onCancel: () => void;
  onConfirm: (newDateStr: string, newSlotTime: string) => void;
}

const WEEKDAYS = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'] as const;

export const RescheduleAppointment: FC<RescheduleAppointmentProps> = ({
  uid,
  appointment,
  startHour = 9,
  endHour = 19,
  stepMinutes = 30,
  isSubmitting = false,
  errorMessage = null,
  onCancel,
  onConfirm,
}) => {
  const now = useCurrentTime();

  const [selectedDateStr, setSelectedDateStr] = useState<string>(() =>
    isPastDate(appointment.date) ? getTodayDateStr() : appointment.date
  );
  const [viewMonth, setViewMonth] = useState<Date>(() =>
    startOfMonth(parseISO(isPastDate(appointment.date) ? getTodayDateStr() : appointment.date))
  );
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const monthLabel = useMemo(() => format(viewMonth, 'LLLL yyyy', { locale: ru }), [viewMonth]);

  const { bookedTimes, isLoading: isLoadingSlots } = useBookedTimesForDate(uid, selectedDateStr);

  const currentMonthStart = useMemo(() => startOfMonth(now), [now]);
  const canGoPrevMonth = viewMonth.getTime() > currentMonthStart.getTime();

  const calendarWeeks = useMemo(() => {
    const gridStart = startOfWeek(startOfMonth(viewMonth), { weekStartsOn: 1 });
    const weeks = [];

    for (let w = 0; w < 6; w++) {
      const days = [];
      for (let d = 0; d < 7; d++) {
        const day = addDays(gridStart, w * 7 + d);
        const dayOfWeek = day.getDay();
        days.push({
          dateStr: format(day, 'yyyy-MM-dd'),
          dayNumber: day.getDate(),
          isCurrentMonth: isSameMonth(day, viewMonth),
          isTodayDay: isToday(day),
          isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
        });
      }
      weeks.push(days);
    }

    return weeks;
  }, [viewMonth]);

  const selectedDateLabel = useMemo(
    () => format(parseISO(selectedDateStr), 'd MMM', { locale: ru }),
    [selectedDateStr]
  );

  const timeSlots = useMemo<string[]>(() => {
    const slots: string[] = [];
    const safeStep = stepMinutes > 0 ? stepMinutes : 30;
    for (let m = startHour * 60; m <= endHour * 60; m += safeStep) {
      slots.push(formatMinutesToTime(m));
    }
    return slots;
  }, [endHour, startHour, stepMinutes]);

  const handlePrevMonth = useCallback(() => {
    if (!canGoPrevMonth) {
      return;
    }
    setViewMonth((prev) => subMonths(prev, 1));
  }, [canGoPrevMonth]);

  const handleNextMonth = useCallback(() => {
    setViewMonth((prev) => addMonths(prev, 1));
  }, []);

  const handleSelectDate = useCallback((dateStr: string) => {
    setSelectedDateStr(dateStr);
    setViewMonth(startOfMonth(parseISO(dateStr)));
    setSelectedTime(null);
  }, []);

  const handleSelectTime = useCallback((time: string) => {
    setSelectedTime(time);
  }, []);

  const handleConfirm = useCallback(() => {
    if (!selectedTime || isSubmitting) {
      return;
    }
    onConfirm(selectedDateStr, selectedTime);
  }, [isSubmitting, onConfirm, selectedDateStr, selectedTime]);

  const isSelectedTimeExpired = Boolean(
    selectedTime && isPastSlot(selectedDateStr, selectedTime, now)
  );
  const canConfirm = Boolean(selectedTime) && !isSelectedTimeExpired && !isSubmitting;

  return (
    <BottomSheetScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topBar}>
        <PressableButton
          onPress={onCancel}
          accessibilityLabel="Назад к записи"
          style={styles.backButton}
          activeScale={0.94}
        >
          <Ionicons name="chevron-back" size={20} color={DARK_THEME.textPrimary} />
        </PressableButton>
        <View style={styles.topTitleBlock}>
          <Text style={styles.title}>Перенос записи</Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {appointment.clientName} • сейчас {appointment.slotTime}
          </Text>
        </View>
        <View style={styles.backButtonPlaceholder} />
      </View>
      <View style={styles.calendarCard}>
        <View style={styles.monthHeader}>
          <Text style={styles.monthTitle}>{monthLabel}</Text>
          <View style={styles.monthNav}>
            <PressableButton
              onPress={handlePrevMonth}
              disabled={!canGoPrevMonth}
              accessibilityLabel="Предыдущий месяц"
              style={[styles.monthNavBtn, !canGoPrevMonth && styles.monthNavBtnDisabled]}
              activeScale={0.92}
            >
              <Ionicons
                name="chevron-back"
                size={18}
                color={canGoPrevMonth ? DARK_THEME.textPrimary : DARK_THEME.textMuted}
              />
            </PressableButton>
            <PressableButton
              onPress={handleNextMonth}
              accessibilityLabel="Следующий месяц"
              style={styles.monthNavBtn}
              activeScale={0.92}
            >
              <Ionicons name="chevron-forward" size={18} color={DARK_THEME.textPrimary} />
            </PressableButton>
          </View>
        </View>
        <View style={styles.weekdaysRow}>
          {WEEKDAYS.map((day, index) => (
            <Text key={day} style={[styles.weekdayText, index >= 5 && styles.weekendWeekdayText]}>
              {day}
            </Text>
          ))}
        </View>
        {calendarWeeks.map((week) => (
          <View key={week[0].dateStr} style={styles.weekRow}>
            {week.map((cell) => (
              <DayCell
                key={cell.dateStr}
                dateStr={cell.dateStr}
                dayNumber={cell.dayNumber}
                isCurrentMonth={cell.isCurrentMonth}
                isSelected={cell.dateStr === selectedDateStr}
                isTodayDay={cell.isTodayDay}
                isWeekend={cell.isWeekend}
                isDisabled={isPastDate(cell.dateStr, now)}
                onSelect={handleSelectDate}
              />
            ))}
          </View>
        ))}
      </View>
      <View style={styles.slotsSection}>
        <View style={styles.slotsHeader}>
          <Text style={styles.sectionLabel}>СВОБОДНОЕ ВРЕМЯ</Text>
          {isLoadingSlots && <ActivityIndicator size="small" color={DARK_THEME.accentText} />}
        </View>
        <View style={styles.slotsGrid}>
          {timeSlots.map((time) => {
            const isOriginal =
              selectedDateStr === appointment.date && time === appointment.slotTime;
            const isBooked = bookedTimes.has(time);

            return (
              <TimeSlotChip
                key={time}
                time={time}
                isBooked={isBooked}
                isOriginal={isOriginal}
                isPast={isPastSlot(selectedDateStr, time, now)}
                isSelected={selectedTime === time && !isSelectedTimeExpired}
                onSelect={handleSelectTime}
              />
            );
          })}
        </View>
      </View>

      {Boolean(errorMessage) && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle-outline" size={16} color={DARK_THEME.dangerText} />
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      )}

      <PressableButton
        onPress={handleConfirm}
        disabled={!canConfirm}
        accessibilityLabel="Подтвердить перенос"
        style={[styles.confirmButton, !canConfirm && styles.confirmButtonDisabled]}
        activeScale={0.98}
      >
        <View style={styles.confirmContent}>
          {isSubmitting ? (
            <ActivityIndicator size="small" color={DARK_THEME.textOnAccent} />
          ) : (
            <Ionicons name="checkmark-done-outline" size={20} color={DARK_THEME.textOnAccent} />
          )}
          <Text style={styles.confirmText}>
            {isSubmitting
              ? 'Переносим...'
              : selectedTime
                ? `Перенести на ${selectedDateLabel}, ${selectedTime}`
                : 'Выберите время'}
          </Text>
        </View>
      </PressableButton>
    </BottomSheetScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 34,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: DARK_THEME.bgCard,
    borderWidth: 1,
    borderColor: DARK_THEME.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPlaceholder: {
    width: 38,
  },
  topTitleBlock: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  title: {
    fontFamily: 'Roboto Slab',
    fontSize: 19,
    fontWeight: '700',
    color: DARK_THEME.textPrimary,
  },
  subtitle: {
    fontFamily: 'Source Sans 3',
    fontSize: 13,
    color: DARK_THEME.textSecondary,
    marginTop: 2,
  },
  calendarCard: {
    backgroundColor: DARK_THEME.bgBase,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: DARK_THEME.borderStrong,
    padding: 12,
    marginBottom: 18,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  monthTitle: {
    fontFamily: 'Source Sans 3',
    fontSize: 15,
    fontWeight: '700',
    color: DARK_THEME.textPrimary,
    textTransform: 'capitalize',
  },
  monthNav: {
    flexDirection: 'row',
    gap: 8,
  },
  monthNavBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: DARK_THEME.bgCard,
    borderWidth: 1,
    borderColor: DARK_THEME.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdaysRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekdayText: {
    flex: 1,
    textAlign: 'center',
    fontFamily: 'Open Sans 3',
    fontSize: 10,
    fontWeight: '700',
    color: DARK_THEME.textMuted,
  },
  weekendWeekdayText: {
    color: DARK_THEME.accentText,
  },
  weekRow: {
    flexDirection: 'row',
  },
  slotsSection: {
    marginBottom: 16,
  },
  slotsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    minHeight: 20,
  },
  sectionLabel: {
    fontFamily: 'Source Sans 3',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: DARK_THEME.textSecondary,
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    backgroundColor: DARK_THEME.dangerBg,
    borderWidth: 1,
    borderColor: DARK_THEME.dangerBorder,
    marginBottom: 12,
  },
  errorText: {
    flex: 1,
    fontFamily: 'Source Sans 3',
    fontSize: 13,
    color: DARK_THEME.dangerText,
  },
  confirmButton: {
    width: '100%',
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: DARK_THEME.accentPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  confirmButtonDisabled: {
    opacity: 0.45,
  },
  confirmContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  confirmText: {
    fontFamily: 'Source Sans 3',
    fontSize: 15,
    fontWeight: '700',
    color: DARK_THEME.textOnAccent,
  },
  monthNavBtnDisabled: {
    opacity: 0.35,
  },
});
