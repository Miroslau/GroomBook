import { FC, memo, useCallback, useMemo } from 'react';
import { PressableButton } from '../Button/Button';
import { View, StyleSheet, Text } from 'react-native';
import { DARK_THEME } from '../../constants/theme';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface MonthDayCellProps {
  day: Date;
  dateStr: string;
  isCurrentMonth: boolean;
  isTodayDay: boolean;
  isWeekend: boolean;
  appointmentsCount: number;
  onPress: (dateStr: string) => void;
}

export const MonthDayCell: FC<MonthDayCellProps> = memo(
  ({ day, dateStr, isCurrentMonth, isTodayDay, isWeekend, appointmentsCount, onPress }) => {
    const handlePress = useCallback(() => {
      onPress(dateStr);
    }, [dateStr, onPress]);

    const accessibilityLabel = useMemo(() => {
      const dateLabel = format(day, 'd MMMM yyyy', { locale: ru });
      const countLabel = appointmentsCount > 0 ? `, записей: ${appointmentsCount}` : '';
      return `${dateLabel}${countLabel}`;
    }, [appointmentsCount, day]);

    return (
      <PressableButton
        onPress={handlePress}
        activeScale={0.94}
        accessibilityLabel={accessibilityLabel}
        style={styles.cellButton}
      >
        <View
          style={[
            styles.dayTile,
            isTodayDay && styles.todayTile,
            !isCurrentMonth && styles.outsideMonthTile,
          ]}
        >
          <Text
            style={[
              styles.dayNumber,
              isWeekend && isCurrentMonth && styles.weekendNumber,
              !isCurrentMonth && styles.outsideMonthNumber,
              isTodayDay && styles.todayNumber,
            ]}
          >
            {day.getDate()}
          </Text>
        </View>

        <View style={styles.badgeSlot}>
          {appointmentsCount > 0 && (
            <View
              style={[
                styles.badge,
                isTodayDay && styles.todayBadge,
                !isCurrentMonth && styles.outsideBadge,
              ]}
            >
              <Text style={[styles.badgeText, isTodayDay && styles.todayBadgeText]}>
                {appointmentsCount}
              </Text>
            </View>
          )}
        </View>
      </PressableButton>
    );
  }
);

MonthDayCell.displayName = 'MonthDayCell';

const styles = StyleSheet.create({
  cellButton: {
    flex: 1,
    minHeight: 58,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  dayTile: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayTile: {
    backgroundColor: DARK_THEME.accentPrimary,
  },
  outsideMonthTile: {
    opacity: 0.4,
  },
  dayNumber: {
    fontFamily: 'Open Sans 3',
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
    color: DARK_THEME.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  weekendNumber: {
    color: DARK_THEME.accentText,
  },
  outsideMonthNumber: {
    color: DARK_THEME.textMuted,
    fontWeight: '500',
  },
  todayNumber: {
    color: DARK_THEME.textOnAccent,
  },
  badgeSlot: {
    height: 16,
    marginTop: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    minWidth: 18,
    height: 15,
    borderRadius: 8,
    paddingHorizontal: 5,
    backgroundColor: DARK_THEME.bgCard,
    borderWidth: 1,
    borderColor: DARK_THEME.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayBadge: {
    backgroundColor: DARK_THEME.accentSoft,
    borderColor: DARK_THEME.accentText,
  },
  outsideBadge: {
    opacity: 0.45,
  },
  badgeText: {
    fontFamily: 'Source Sans 3',
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 12,
    color: DARK_THEME.accentText,
    fontVariant: ['tabular-nums'],
  },
  todayBadgeText: {
    color: DARK_THEME.textPrimary,
  },
});
