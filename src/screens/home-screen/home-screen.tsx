import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, StyleSheet, View, Keyboard, StatusBar } from 'react-native';
import { auth } from '../../utils/firebaseConfig';
import { signOut } from 'firebase/auth';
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
import { UserData } from '../../store/feature/auth/authSlice';
import {
  createAppointment,
  subscribeToWeekAppointments,
  unsubscribeFromAppointments,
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

const HomeScreen = () => {
  const route = useRoute<RouteProp<MainTabParamList, 'Home'>>();
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList, 'Home'>>();

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeSlot, setActiveSlot] = useState<TimelineSlot | null>(null);
  const bottomSheetRef = useRef<BottomSheetModalRef>(null);

  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useDispatch<AppDispatch>();

  const dateStr = useMemo(() => format(selectedDate, 'yyyy-MM-dd'), [selectedDate]);
  const weekStartDate = useMemo(
    () => format(startOfWeek(selectedDate, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
    [selectedDate]
  );

  const appointmentsCountMap = useAppSelector(selectAppointmentsCountMap);
  const { dayAppointmentsMap, bookedTimes } = useAppSelector((state) =>
    selectTimelineDataForDate(state, dateStr)
  );

  const handleSlotPress = useCallback((slot: TimelineSlot) => {
    setActiveSlot(slot);
    bottomSheetRef.current?.present();
  }, []);

  const handleFormSubmit = useCallback(
    async (formData: AppointmentFormData) => {
      if (!user || !activeSlot) return;
      const { uid } = user as UserData;
      setIsSubmitting(true);
      try {
        Keyboard.dismiss();

        await dispatch(
          createAppointment({
            uid,
            dateStr,
            slotTime: activeSlot.time,
            formData,
          })
        ).unwrap();

        bottomSheetRef.current?.dismiss();
      } catch (error: unknown) {
      } finally {
        setIsSubmitting(false);
      }
    },
    [activeSlot, dateStr, dispatch, user]
  );

  const handleModalDismiss = useCallback(() => {
    setActiveSlot(null);
  }, []);

  const handleDateChange = useCallback((date: Date) => {
    setSelectedDate(date);
  }, []);

  const renderSlotContent = useCallback(
    (slot: TimelineSlot) => (
      <TimelineSlotItem
        slot={slot}
        appointment={dayAppointmentsMap.get(slot.time)}
        onPress={handleSlotPress}
      />
    ),
    [dayAppointmentsMap, handleSlotPress]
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
    if (!user?.uid) return;

    dispatch(subscribeToWeekAppointments({ weekStartDate, uid: user.uid }));

    return () => {
      dispatch(unsubscribeFromAppointments());
    };
  }, [dispatch, weekStartDate, user?.uid]);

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
        snapPoints={['60%', '90%']}
        onDismiss={handleModalDismiss}
      >
        {activeSlot && (
          <AppointmentForm
            time={activeSlot.time}
            dateStr={dateStr}
            isLoading={isSubmitting}
            onSubmit={handleFormSubmit}
          />
        )}
      </CustomBottomSheetModal>
      {/*<PressableButton
        accessibilityLabel="Выйти из аккаунта"
        style={styles.logoutButton}
        onPress={handleLogOut}
      >
        <Text style={styles.logoutText}>Log Out</Text>
      </PressableButton>*/}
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
