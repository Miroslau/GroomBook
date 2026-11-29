import React, { useCallback, useMemo } from 'react';
import { View, StyleSheet, StatusBar, Text } from 'react-native';
import { DARK_THEME } from '../../constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../../types/ParamList';
import { useCalendarPager } from '../../hooks/useCalendarPager';
import { useMonthAppointments } from '../../hooks/useMonthAppointments';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { PressableButton } from '../../components/Button/Button';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import PagerView from 'react-native-pager-view';
import { CENTER_MONTH_INDEX, MONTH_OFFSETS } from '../../constants/pager-constants';
import { MonthGrid } from '../../components/Month/MonthGrid';

type CalendarNavProp = BottomTabNavigationProp<MainTabParamList, 'Calendar'>;

const WEEKDAYS: readonly { label: string; isWeekend: boolean }[] = [
  { label: 'ПН', isWeekend: false },
  { label: 'ВТ', isWeekend: false },
  { label: 'СР', isWeekend: false },
  { label: 'ЧТ', isWeekend: false },
  { label: 'ПТ', isWeekend: false },
  { label: 'СБ', isWeekend: true },
  { label: 'ВС', isWeekend: true },
];

const CalendarScreen = () => {
  const navigation = useNavigation<CalendarNavProp>();

  const {
    pagerRef,
    anchorMonth,
    months,
    isCurrentMonth,
    handlePageSelected,
    handlePageScrollStateChanged,
    goToPrevMonth,
    goToNextMonth,
    goToToday,
  } = useCalendarPager();

  const { appointmentsCountMap, currentMonthTotal } = useMonthAppointments(anchorMonth);

  const monthTitle = useMemo(() => format(anchorMonth, 'LLLL yyyy', { locale: ru }), [anchorMonth]);

  const handleSelectDate = useCallback(
    (dateStr: string) => {
      navigation.navigate('Home', { selectedDate: dateStr });
    },
    [navigation]
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.eyebrow}>КАЛЕНДАРЬ</Text>
            <Text style={styles.monthTitle}>{monthTitle}</Text>
          </View>

          <View style={styles.controlsRow}>
            {!isCurrentMonth && (
              <PressableButton
                onPress={goToToday}
                accessibilityLabel="Перейти к текущему месяцу"
                style={styles.todayButton}
                activeScale={0.96}
              >
                <Text style={styles.todayButtonText}>Сегодня</Text>
              </PressableButton>
            )}
            <PressableButton
              onPress={goToPrevMonth}
              accessibilityLabel="Предыдущий месяц"
              style={styles.navIconButton}
              activeScale={0.94}
            >
              <Ionicons name="chevron-back" size={20} color={DARK_THEME.textPrimary} />
            </PressableButton>
            <PressableButton
              onPress={goToNextMonth}
              accessibilityLabel="Следующий месяц"
              style={styles.navIconButton}
              activeScale={0.94}
            >
              <Ionicons name="chevron-forward" size={20} color={DARK_THEME.textPrimary} />
            </PressableButton>
          </View>
        </View>

        <View style={styles.weekdaysRow}>
          {WEEKDAYS.map((item) => (
            <View key={item.label} style={styles.weekdayCell}>
              <Text style={[styles.weekdayText, item.isWeekend && styles.weekendWeekdayText]}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <PagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={CENTER_MONTH_INDEX}
        offscreenPageLimit={1}
        onPageSelected={handlePageSelected}
        onPageScrollStateChanged={handlePageScrollStateChanged}
      >
        {months.map((monthDate, index) => (
          <View key={MONTH_OFFSETS[index]} collapsable={false} style={styles.pageSlot}>
            <MonthGrid
              monthDate={monthDate}
              appointmentsCountMap={appointmentsCountMap}
              onSelectDate={handleSelectDate}
            />
          </View>
        ))}
      </PagerView>

      <View style={styles.footerCard}>
        <View style={styles.footerLeft}>
          <View style={styles.footerIcon}>
            <Ionicons name="calendar-outline" size={18} color={DARK_THEME.accentText} />
          </View>
          <View>
            <Text style={styles.footerLabel}>Записей за месяц</Text>
            <Text style={styles.footerHint}>Нажмите на день, чтобы открыть расписание</Text>
          </View>
        </View>
      </View>

      <View style={styles.totalPill}>
        <Text style={styles.totalValue}>{currentMonthTotal}</Text>
      </View>
    </SafeAreaView>
  );
};

export default CalendarScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DARK_THEME.bgBase,
  },
  header: {
    backgroundColor: DARK_THEME.bgSurface,
    borderBottomWidth: 1,
    borderBottomColor: DARK_THEME.borderStrong,
    paddingTop: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
    gap: 12,
  },
  eyebrow: {
    fontFamily: 'Source Sans 3',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: DARK_THEME.accentText,
  },
  monthTitle: {
    fontFamily: 'Roboto Slab',
    fontSize: 22,
    fontWeight: 'bold',
    lineHeight: 28,
    color: DARK_THEME.textPrimary,
    textTransform: 'capitalize',
    marginTop: 2,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  todayButton: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: DARK_THEME.accentSoft,
    borderWidth: 1,
    borderColor: DARK_THEME.dividerAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayButtonText: {
    fontFamily: 'Source Sans 3',
    fontSize: 12,
    fontWeight: '700',
    color: DARK_THEME.accentText,
  },
  navIconButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: DARK_THEME.bgCard,
    borderWidth: 1,
    borderColor: DARK_THEME.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdaysRow: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekdayText: {
    fontFamily: 'Open Sans 3',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: DARK_THEME.textMuted,
  },
  weekendWeekdayText: {
    color: DARK_THEME.accentText,
  },
  pager: {
    flex: 1,
  },
  pageSlot: {
    flex: 1,
  },
  footerCard: {
    marginHorizontal: 16,
    marginBottom: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: DARK_THEME.bgSurface,
    borderWidth: 1,
    borderColor: DARK_THEME.borderStrong,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  footerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  footerIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: DARK_THEME.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerLabel: {
    fontFamily: 'Source Sans 3',
    fontSize: 14,
    fontWeight: '700',
    color: DARK_THEME.textPrimary,
  },
  footerHint: {
    fontFamily: 'Source Sans 3',
    fontSize: 12,
    fontWeight: '400',
    color: DARK_THEME.textSecondary,
    marginTop: 1,
  },
  totalPill: {
    minWidth: 38,
    height: 32,
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: DARK_THEME.accentSoft,
    borderWidth: 1,
    borderColor: DARK_THEME.dividerAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  totalValue: {
    fontFamily: 'Source Sans 3',
    fontSize: 15,
    fontWeight: '700',
    color: DARK_THEME.accentText,
    fontVariant: ['tabular-nums'],
  },
});
