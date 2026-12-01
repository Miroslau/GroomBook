import { FC, memo, useCallback } from 'react';
import { PressableButton } from '../Button/Button';
import { View, StyleSheet, Text } from 'react-native';
import { DARK_THEME } from '../../constants/theme';

interface DayCellProps {
  dateStr: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isSelected: boolean;
  isTodayDay: boolean;
  isWeekend: boolean;
  isDisabled?: boolean;
  onSelect: (dateStr: string) => void;
}
export const DayCell: FC<DayCellProps> = memo(
  ({
    dateStr,
    dayNumber,
    isCurrentMonth,
    isSelected,
    isTodayDay,
    isWeekend,
    onSelect,
    isDisabled,
  }) => {
    const handlePress = useCallback(() => {
      onSelect(dateStr);
    }, [dateStr, onSelect]);
    return (
      <PressableButton
        onPress={handlePress}
        disabled={isDisabled}
        accessibilityLabel={`Выбрать дату ${dateStr}${isDisabled ? ', недоступна' : ''}`}
        style={styles.cell}
        activeScale={0.92}
      >
        <View
          style={[
            styles.tile,
            isTodayDay && !isSelected && styles.todayTile,
            isSelected && styles.selectedTile,
            (!isCurrentMonth || isDisabled) && styles.outsideTile,
          ]}
        >
          <Text
            style={[
              styles.text,
              isWeekend && isCurrentMonth && !isSelected && !isDisabled && styles.weekendText,
              (!isCurrentMonth || isDisabled) && styles.outsideText,
              isSelected && styles.selectedText,
            ]}
          >
            {dayNumber}
          </Text>
        </View>
      </PressableButton>
    );
  }
);

DayCell.displayName = 'DayCell';

const styles = StyleSheet.create({
  cell: {
    flex: 1,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tile: {
    width: 34,
    height: 34,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayTile: {
    borderWidth: 1,
    borderColor: DARK_THEME.accentPrimary,
    backgroundColor: DARK_THEME.accentSoft,
  },
  selectedTile: {
    backgroundColor: DARK_THEME.accentPrimary,
  },
  outsideTile: {
    opacity: 0.35,
  },
  text: {
    fontFamily: 'Open Sans 3',
    fontSize: 13,
    fontWeight: '700',
    color: DARK_THEME.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  weekendText: {
    color: DARK_THEME.accentText,
  },
  outsideText: {
    color: DARK_THEME.textMuted,
    fontWeight: '500',
  },
  selectedText: {
    color: DARK_THEME.textOnAccent,
  },
});
