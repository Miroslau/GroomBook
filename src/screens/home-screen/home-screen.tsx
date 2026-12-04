import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, StyleSheet, View, Keyboard, StatusBar, Alert } from 'react-native';
import DateSlider from '../../components/DateSlider/DateSlider';
import { format, isValid, parseISO, startOfWeek } from 'date-fns';
import { TimeLine } from '../../components/TimeLine/TimeLine';
import { TimelineSlot } from '../../types/TimelineSlot';
import CustomBottomSheetModal, {
  BottomSheetModalRef,
} from '../../components/BottomSheetModal/CustomBottomSheetModal';
import { AppointmentForm } from '../../components/form/AppointmentForm';
import { useDispatch } from 'react-redux';
import { AppDispatch, useAppSelector } from '../../store/store';
import {
  createAppointment,
  deleteAppointment,
  moveAppointment,
  subscribeToWeekAppointments,
  unsubscribeFromAppointments,
  updateAppointment,
} from '../../store/feature/appointment/appointmentsSlice';
import {
  selectAppointmentsCountMap,
  selectTimelineDataForDate,
} from '../../store/feature/appointment/appointmentsSelectors';
import { AppointmentFormData } from '../../types/appointmentFormSchema';
import { TimelineSlotItem } from '../../components/TimeLine/TimelineSlotItem';
import { DARK_THEME, LAYOUT } from '../../constants/theme';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { MainTabParamList } from '../../types/ParamList';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { FirestoreAppointment } from '../../types/FirestoreAppointment';
import { RescheduleAppointment } from '../../components/RescheduleAppointment/RescheduleAppointment';
import { isPastSlot } from '../../utils/timeUtils';
import { useCurrentTime } from '../../hooks/useCurrentTime';

type SheetMode = 'form' | 'reschedule';

const HomeScreen = () => {
  const route = useRoute<RouteProp<MainTabParamList, 'Home'>>();
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList, 'Home'>>();

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [sheetMode, setSheetMode] = useState<SheetMode>('form');
  const [activeSlot, setActiveSlot] = useState<TimelineSlot | null>(null);
  const [rescheduleError, setRescheduleError] = useState<string | null>(null);
  const bottomSheetRef = useRef<BottomSheetModalRef>(null);

  const dateStr = useMemo(() => format(selectedDate, 'yyyy-MM-dd'), [selectedDate]);

  const { dayAppointmentsMap, bookedTimes } = useAppSelector((state) =>
    selectTimelineDataForDate(state, dateStr)
  );

  const activeAppointment = useMemo<FirestoreAppointment | undefined>(
    () => (activeSlot ? dayAppointmentsMap.get(activeSlot.time) : undefined),
    [activeSlot, dayAppointmentsMap]
  );

  const snapPoints = useMemo(() => ['72%', '92%'], []);

  const uid = useAppSelector((state) => state.auth.user?.uid);
  const dispatch = useDispatch<AppDispatch>();

  const now = useCurrentTime();

  const weekStartDate = useMemo(
    () => format(startOfWeek(selectedDate, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
    [selectedDate]
  );

  const appointmentsCountMap = useAppSelector(selectAppointmentsCountMap);

  const handleSlotPress = useCallback(
    (slot: TimelineSlot) => {
      const existingAppointment = dayAppointmentsMap.get(slot.time);

      if (!existingAppointment && isPastSlot(dateStr, slot.time, now)) {
        return;
      }

      setActiveSlot(slot);
      setSheetMode('form');
      setRescheduleError(null);
      bottomSheetRef.current?.present();
    },
    [dateStr, dayAppointmentsMap, now]
  );

  const handleFormSubmit = useCallback(
    async (formData: AppointmentFormData) => {
      if (!uid || !activeSlot) return;
      setIsSubmitting(true);
      try {
        Keyboard.dismiss();
        if (activeAppointment) {
          await dispatch(
            updateAppointment({
              uid: uid,
              appointmentId: activeAppointment.id,
              formData,
            })
          ).unwrap();
        } else {
          await dispatch(
            createAppointment({
              uid: uid,
              dateStr,
              slotTime: activeSlot.time,
              formData,
            })
          ).unwrap();
        }
        bottomSheetRef.current?.dismiss();
      } catch (error: unknown) {
        const message = typeof error === 'string' ? error : 'Не удалось сохранить запись.';
        Alert.alert('Ошибка', message);
      } finally {
        setIsSubmitting(false);
      }
    },
    [activeAppointment, activeSlot, dateStr, dispatch, uid]
  );

  const handleDeleteAppointment = useCallback(
    async (appointment: FirestoreAppointment) => {
      if (!uid) return;

      setIsDeleting(true);

      try {
        await dispatch(
          deleteAppointment({
            uid: uid,
            appointmentId: appointment.id!,
          })
        ).unwrap();

        bottomSheetRef.current?.dismiss();
      } catch (error: unknown) {
        const message = typeof error === 'string' ? error : 'Не удалось удалить запись.';
        Alert.alert('Ошибка', message);
      } finally {
        setIsDeleting(false);
      }
    },
    [dispatch, uid]
  );

  const handleModalDismiss = useCallback(() => {
    setActiveSlot(null);
    setSheetMode('form');
    setRescheduleError(null);
  }, []);

  const handleDateChange = useCallback((date: Date) => {
    setSelectedDate(date);
  }, []);

  const handleStartReschedule = useCallback(() => {
    Keyboard.dismiss();
    setRescheduleError(null);
    setSheetMode('reschedule');
  }, []);

  const handleCancelReschedule = useCallback(() => {
    setRescheduleError(null);
    setSheetMode('form');
  }, []);

  const handleConfirmReschedule = useCallback(
    async (newDateStr: string, newSlotTime: string) => {
      if (!uid || !activeAppointment) return;

      setIsSubmitting(true);
      setRescheduleError(null);
      try {
        await dispatch(
          moveAppointment({
            uid: uid,
            appointment: activeAppointment,
            newDateStr,
            newSlotTime,
            currentWeekStartDate: weekStartDate,
          })
        ).unwrap();

        bottomSheetRef.current?.dismiss();

        if (newDateStr !== dateStr) {
          const nextDate = parseISO(newDateStr);
          if (isValid(nextDate)) {
            setSelectedDate(nextDate);
          }
        }
      } catch (error: unknown) {
        setRescheduleError(typeof error === 'string' ? error : 'Не удалось перенести запись.');
      } finally {
        setIsSubmitting(false);
      }
    },
    [activeAppointment, dateStr, dispatch, uid, weekStartDate]
  );

  const renderSlotContent = useCallback(
    (slot: TimelineSlot) => (
      <TimelineSlotItem
        slot={slot}
        appointment={dayAppointmentsMap.get(slot.time)}
        isPast={isPastSlot(dateStr, slot.time, now)}
        onPress={handleSlotPress}
      />
    ),
    [dateStr, dayAppointmentsMap, handleSlotPress, now]
  );

  useEffect(() => {
    const paramDate = route.params?.selectedDate;
    if (!paramDate) {
      return;
    }

    const parsedDate = parseISO(paramDate);

    if (isValid(parsedDate)) {
      setSelectedDate(parsedDate);
    }

    navigation.setParams({ selectedDate: undefined });
  }, [navigation, route.params?.selectedDate]);

  useEffect(() => {
    if (!uid) return;

    dispatch(subscribeToWeekAppointments({ weekStartDate, uid: uid }));

    return () => {
      dispatch(unsubscribeFromAppointments());
    };
  }, [dispatch, weekStartDate, uid]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" />
      <DateSlider
        selectedDate={selectedDate}
        onDateChange={handleDateChange}
        appointmentsCountMap={appointmentsCountMap}
      />
      <View style={styles.tableHeader}>
        <View style={styles.timeColumn}>
          <Text style={styles.headerText}>ВРЕМЯ</Text>
        </View>
        <View style={styles.timelineDivider} />
        <View style={styles.contentColumn}>
          <Text style={styles.headerText}>СТАТУС СЛОТА</Text>
        </View>
      </View>
      <TimeLine
        startHour={9}
        endHour={19}
        stepMinutes={30}
        bookedTimes={bookedTimes}
        renderItem={renderSlotContent}
      />
      <CustomBottomSheetModal
        ref={bottomSheetRef}
        snapPoints={snapPoints}
        onDismiss={handleModalDismiss}
      >
        {activeSlot && sheetMode === 'form' && (
          <AppointmentForm
            key={activeAppointment?.id ?? activeSlot.id}
            time={activeSlot.time}
            dateStr={dateStr}
            appointment={activeAppointment}
            isLoading={isSubmitting}
            isDeleting={isDeleting}
            onSubmit={handleFormSubmit}
            onDelete={handleDeleteAppointment}
            onStartReschedule={handleStartReschedule}
          />
        )}
        {activeAppointment && uid && sheetMode === 'reschedule' && (
          <RescheduleAppointment
            uid={uid}
            appointment={activeAppointment}
            startHour={9}
            endHour={19}
            stepMinutes={30}
            isSubmitting={isSubmitting}
            errorMessage={rescheduleError}
            onCancel={handleCancelReschedule}
            onConfirm={handleConfirmReschedule}
          />
        )}
      </CustomBottomSheetModal>
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DARK_THEME.bgSurface,
  },
  tableHeader: {
    flexDirection: 'row',
    height: 36,
    alignItems: 'center',
    backgroundColor: DARK_THEME.bgSurface,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: DARK_THEME.borderStrong,
  },
  headerText: {
    fontFamily: 'Source Sans 3',
    fontSize: 11,
    fontWeight: '700',
    color: DARK_THEME.textSecondary,
    letterSpacing: 0.8,
  },
  timeColumn: {
    width: LAYOUT.timeColumnWidth,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineDivider: {
    width: LAYOUT.dividerWidth,
    height: '100%',
    backgroundColor: DARK_THEME.dividerAccent,
  },
  contentColumn: {
    flex: 1,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
});
