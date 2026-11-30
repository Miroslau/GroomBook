import { AppointmentFormData, appointmentFormSchema } from '../../types/appointmentFormSchema';
import { FC, useCallback, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { View, StyleSheet, Text, Alert, ActivityIndicator } from 'react-native';
import { FormInput } from './form-input/FormInput';
import { PressableButton } from '../Button/Button';
import { FirestoreAppointment } from '../../types/FirestoreAppointment';
import { format, isValid, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import { DARK_THEME } from '../../constants/theme';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { Ionicons } from '@react-native-vector-icons/ionicons';

interface AppointmentFormProps {
  time: string;
  dateStr: string;
  appointment?: FirestoreAppointment;
  onSubmit: (data: AppointmentFormData) => void;
  onDelete?: (appointment: FirestoreAppointment) => void;
  onStartReschedule?: () => void;
  isLoading?: boolean;
  isDeleting?: boolean;
}

export const AppointmentForm: FC<AppointmentFormProps> = ({
  time,
  dateStr,
  appointment,
  onSubmit,
  onDelete,
  onStartReschedule,
  isLoading = false,
  isDeleting = false,
}) => {
  const isEditing = Boolean(appointment);
  const isBusy = isLoading || isDeleting;

  const { control, handleSubmit } = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: {
      clientName: appointment?.clientName ?? '',
      pet: appointment?.pet ?? '',
      service: appointment?.service ?? '',
    },
  });

  const formattedDate = useMemo(() => {
    const parsed = parseISO(dateStr);
    return isValid(parsed) ? format(parsed, 'd MMMM, EEEEEE', { locale: ru }) : dateStr;
  }, [dateStr]);

  const handleDeletePress = useCallback(() => {
    if (!appointment || !onDelete || isBusy) {
      return;
    }

    Alert.alert('Удалить запись?', `${appointment.clientName} • ${formattedDate}, ${time}`, [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: () => onDelete(appointment),
      },
    ]);
  }, [appointment, formattedDate, isBusy, onDelete, time]);

  const handleFormSubmit = useCallback(
    (data: AppointmentFormData) => {
      onSubmit(data);
    },
    [onSubmit]
  );

  return (
    <BottomSheetScrollView
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>{isEditing ? 'Запись клиента' : 'Новая запись'}</Text>

        <View style={styles.slotBadge}>
          <Ionicons name="calendar-outline" size={14} color={DARK_THEME.accentText} />
          <Text style={styles.slotBadgeText}>{formattedDate}</Text>
          <View style={styles.slotBadgeDot} />
          <Ionicons name="time-outline" size={14} color={DARK_THEME.accentText} />
          <Text style={styles.slotBadgeTime}>{time}</Text>
        </View>
      </View>

      <View style={styles.formFields}>
        <FormInput
          control={control}
          name="clientName"
          label="Клиент"
          required
          iconName="person-outline"
          placeholder="Например, Анна Иванова"
          autoCapitalize="words"
          autoComplete="off"
          autoCorrect={false}
          returnKeyType="next"
        />

        <FormInput
          control={control}
          name="pet"
          label="Питомец (порода / кличка)"
          iconName="paw-outline"
          placeholder="Например, Пудель Коко"
          autoCapitalize="sentences"
          autoComplete="off"
          autoCorrect={false}
          returnKeyType="next"
        />

        <FormInput
          control={control}
          name="service"
          label="Услуга"
          iconName="cut-outline"
          placeholder="Например, Комплексный груминг"
          autoCapitalize="sentences"
          autoComplete="off"
          autoCorrect={false}
          returnKeyType="done"
        />
      </View>

      <PressableButton
        onPress={handleSubmit(handleFormSubmit)}
        disabled={isBusy}
        accessibilityLabel={isEditing ? 'Сохранить изменения' : 'Создать запись'}
        style={[styles.submitButton, isBusy && styles.buttonDisabled]}
        activeScale={0.98}
      >
        <View style={styles.buttonContent}>
          {isLoading ? (
            <ActivityIndicator size="small" color={DARK_THEME.textOnAccent} />
          ) : (
            <Ionicons
              name={isEditing ? 'checkmark-circle-outline' : 'add-circle-outline'}
              size={20}
              color={DARK_THEME.textOnAccent}
            />
          )}
          <Text style={styles.submitText}>
            {isLoading ? 'Сохранение...' : isEditing ? 'Сохранить изменения' : 'Создать запись'}
          </Text>
        </View>
      </PressableButton>

      {isEditing && (
        <View style={styles.secondaryActionsRow}>
          {onStartReschedule && (
            <PressableButton
              onPress={onStartReschedule}
              disabled={isBusy}
              accessibilityLabel="Перенести запись"
              style={[styles.secondaryButton, styles.rescheduleButton]}
              activeScale={0.97}
            >
              <View style={styles.buttonContent}>
                <Ionicons name="swap-horizontal-outline" size={18} color={DARK_THEME.accentText} />
                <Text style={styles.rescheduleText}>Перенести</Text>
              </View>
            </PressableButton>
          )}

          {onDelete && (
            <PressableButton
              onPress={handleDeletePress}
              disabled={isBusy}
              accessibilityLabel="Удалить запись"
              style={[styles.secondaryButton, styles.deleteButton]}
              activeScale={0.97}
            >
              <View style={styles.buttonContent}>
                {isDeleting ? (
                  <ActivityIndicator size="small" color={DARK_THEME.dangerText} />
                ) : (
                  <Ionicons name="trash-outline" size={18} color={DARK_THEME.dangerText} />
                )}
                <Text style={styles.deleteText}>{isDeleting ? 'Удаление...' : 'Удалить'}</Text>
              </View>
            </PressableButton>
          )}
        </View>
      )}
    </BottomSheetScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  title: {
    fontFamily: 'Roboto Slab',
    fontSize: 21,
    fontWeight: '700',
    lineHeight: 28,
    color: DARK_THEME.textPrimary,
  },
  slotBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: DARK_THEME.accentSoft,
    borderWidth: 1,
    borderColor: DARK_THEME.dividerAccent,
  },
  slotBadgeText: {
    fontFamily: 'Source Sans 3',
    fontSize: 13,
    fontWeight: '600',
    color: DARK_THEME.textPrimary,
    textTransform: 'capitalize',
  },
  slotBadgeDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: DARK_THEME.textMuted,
    marginHorizontal: 2,
  },
  slotBadgeTime: {
    fontFamily: 'Source Sans 3',
    fontSize: 13,
    fontWeight: '700',
    color: DARK_THEME.accentText,
    fontVariant: ['tabular-nums'],
  },
  formFields: {
    width: '100%',
    marginBottom: 8,
  },
  submitButton: {
    width: '100%',
    minHeight: 52,
    backgroundColor: DARK_THEME.accentPrimary,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitText: {
    fontFamily: 'Source Sans 3',
    fontSize: 16,
    fontWeight: '700',
    color: DARK_THEME.textOnAccent,
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  rescheduleButton: {
    backgroundColor: DARK_THEME.accentSoft,
    borderColor: DARK_THEME.dividerAccent,
  },
  rescheduleText: {
    fontFamily: 'Source Sans 3',
    fontSize: 14,
    fontWeight: '700',
    color: DARK_THEME.accentText,
  },
  deleteButton: {
    backgroundColor: DARK_THEME.dangerBg,
    borderColor: DARK_THEME.dangerBorder,
  },
  deleteText: {
    fontFamily: 'Source Sans 3',
    fontSize: 14,
    fontWeight: '700',
    color: DARK_THEME.dangerText,
  },
});
