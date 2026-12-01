import { TimelineSlot } from '../../types/TimelineSlot';
import { FirestoreAppointment } from '../../types/FirestoreAppointment';
import { FC, memo, useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableButton } from '../Button/Button';
import GroomingCard from '../GroomingCard/GroomingCard';
import { DARK_THEME } from '../../constants/theme';

interface TimelineSlotItemProps {
  slot: TimelineSlot;
  appointment?: FirestoreAppointment;
  onPress: (slot: TimelineSlot) => void;
  isPast?: boolean;
}

export const TimelineSlotItem: FC<TimelineSlotItemProps> = memo(
  ({ slot, appointment, onPress, isPast = false }) => {
    const isPastEmpty = isPast && slot.isAvailable;
    const handlePress = useCallback(() => {
      onPress(slot);
    }, [onPress, slot]);

    if (isPastEmpty) {
      return (
        <View
          style={styles.slotPressable}
          accessibilityLabel={`Слот на ${slot.time}. Время прошло`}
        >
          <View style={styles.emptySlotContainer}>
            <Text style={styles.pastEmptyText}>Время прошло</Text>
          </View>
        </View>
      );
    }

    return (
      <PressableButton
        onPress={handlePress}
        activeScale={slot.isAvailable ? 0.98 : 0.99}
        accessibilityLabel={`Слот на ${slot.time}. ${slot.isAvailable ? 'Свободно' : 'Занято'}`}
        style={styles.slotPressable}
      >
        {slot.isAvailable ? (
          <View style={styles.emptySlotContainer}>
            <Text style={styles.availableText}>+ Добавить запись</Text>
          </View>
        ) : (
          appointment && (
            <View style={isPast ? styles.pastCardWrapper : undefined}>
              <GroomingCard
                clientName={appointment.clientName}
                pet={appointment.pet}
                service={appointment.service}
              />
            </View>
          )
        )}
      </PressableButton>
    );
  }
);

TimelineSlotItem.displayName = 'TimelineSlotItem';

const styles = StyleSheet.create({
  slotPressable: {
    flex: 1,
    width: '100%',
    paddingVertical: 8,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  emptySlotContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  availableText: {
    fontFamily: 'Source Sans 3',
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
    color: DARK_THEME.textMuted,
  },
  pastEmptySlot: {
    flex: 1,
    minHeight: 56,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: DARK_THEME.borderSubtle,
    backgroundColor: 'rgba(15, 21, 33, 0.35)',
    justifyContent: 'center',
    paddingHorizontal: 14,
    opacity: 0.5,
  },
  pastEmptyText: {
    fontFamily: 'Source Sans 3',
    fontSize: 13,
    fontWeight: '500',
    color: DARK_THEME.textMuted,
  },
  pastCardWrapper: {
    opacity: 0.72,
  },
});
