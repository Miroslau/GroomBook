import React, { memo, useCallback } from 'react';
import { StyleSheet, Text } from 'react-native';
import { DARK_THEME } from '../../constants/theme';
import { PressableButton } from '../Button/Button';

interface TimeSlotChipProps {
  time: string;
  isBooked: boolean;
  isOriginal: boolean;
  isSelected: boolean;
  isPast?: boolean;
  onSelect: (time: string) => void;
}

export const TimeSlotChip: React.FC<TimeSlotChipProps> = memo(
  ({ time, isBooked, isOriginal, isSelected, onSelect, isPast }) => {
    const isDisabled = isBooked || isOriginal || Boolean(isPast);

    const handlePress = useCallback(() => {
      onSelect(time);
    }, [onSelect, time]);

    return (
      <PressableButton
        onPress={handlePress}
        disabled={isDisabled}
        activeScale={0.95}
        accessibilityLabel={`Время ${time}${
          isOriginal
            ? ', текущая запись'
            : isBooked
              ? ', занято'
              : isPast
                ? ', время прошло'
                : ', свободно'
        }`}
        style={[
          styles.chip,
          isSelected && styles.chipSelected,
          isOriginal && styles.chipOriginal,
          isBooked && !isOriginal && styles.chipBooked,
          isPast && !isBooked && !isOriginal && styles.chipPast,
        ]}
      >
        <Text
          style={[
            styles.chipText,
            isSelected && styles.chipTextSelected,
            isOriginal && styles.chipTextOriginal,
            isBooked && !isOriginal && styles.chipTextBooked,
            isPast && !isBooked && !isOriginal && styles.chipTextPast,
          ]}
        >
          {time}
        </Text>
      </PressableButton>
    );
  }
);

TimeSlotChip.displayName = 'TimeSlotChip';

const styles = StyleSheet.create({
  chip: {
    width: '23%',
    minHeight: 42,
    borderRadius: 10,
    backgroundColor: DARK_THEME.bgBase,
    borderWidth: 1,
    borderColor: DARK_THEME.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: DARK_THEME.accentPrimary,
    borderColor: DARK_THEME.accentPrimary,
  },
  chipOriginal: {
    backgroundColor: DARK_THEME.accentSoft,
    borderColor: DARK_THEME.dividerAccent,
    opacity: 0.8,
  },
  chipBooked: {
    backgroundColor: DARK_THEME.bgBase,
    borderColor: DARK_THEME.borderSubtle,
    opacity: 0.35,
  },
  chipText: {
    fontFamily: 'Source Sans 3',
    fontSize: 13,
    fontWeight: '700',
    color: DARK_THEME.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  chipTextSelected: {
    color: DARK_THEME.textOnAccent,
  },
  chipTextOriginal: {
    color: DARK_THEME.accentText,
  },
  chipTextBooked: {
    color: DARK_THEME.textMuted,
    textDecorationLine: 'line-through',
  },
  chipPast: {
    backgroundColor: DARK_THEME.bgBase,
    borderColor: DARK_THEME.borderSubtle,
    opacity: 0.3,
  },
  chipTextPast: {
    color: DARK_THEME.textMuted,
  },
});
