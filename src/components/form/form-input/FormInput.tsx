import { Control, Controller, FieldPath, FieldValues } from 'react-hook-form';
import { Text, TextInputProps, View, StyleSheet } from 'react-native';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { ComponentProps, useCallback, useState } from 'react';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { DARK_THEME } from '../../../constants/theme';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

interface FormInputProps<T extends FieldValues> extends Omit<
  TextInputProps,
  'value' | 'onChangeText' | 'onBlur'
> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  iconName?: IoniconName;
  required?: boolean;
}

export const FormInput = <T extends FieldValues>({
  control,
  name,
  label,
  iconName,
  required = false,
  ...inputProps
}: FormInputProps<T>) => {
  const [isFocused, setIsFocused] = useState<boolean>(false);

  const handleFocus = useCallback(() => {
    setIsFocused(true);
  }, []);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => {
        const handleBlur = () => {
          setIsFocused(false);
          onBlur();
        };

        return (
          <View style={styles.wrapper}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>{label}</Text>
              {required && <Text style={styles.requiredMark}>*</Text>}
            </View>
            <View
              style={[
                styles.inputContainer,
                isFocused && styles.inputFocused,
                Boolean(error) && styles.inputError,
              ]}
            >
              {iconName && (
                <Ionicons
                  name={iconName}
                  size={18}
                  color={
                    error
                      ? DARK_THEME.dangerText
                      : isFocused
                        ? DARK_THEME.accentText
                        : DARK_THEME.textMuted
                  }
                  style={styles.icon}
                />
              )}

              <BottomSheetTextInput
                {...inputProps}
                value={typeof value === 'string' ? value : ''}
                onChangeText={onChange}
                onFocus={handleFocus}
                onBlur={handleBlur}
                maxLength={inputProps.maxLength ?? 100}
                placeholderTextColor={DARK_THEME.textMuted}
                selectionColor={DARK_THEME.accentPrimary}
                style={styles.input}
              />
            </View>

            {Boolean(error?.message) && <Text style={styles.errorText}>{error?.message}</Text>}
          </View>
        );
      }}
    />
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginBottom: 6,
    marginLeft: 2,
  },
  label: {
    fontFamily: 'Source Sans 3',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
    color: DARK_THEME.textSecondary,
  },
  requiredMark: {
    fontSize: 13,
    fontWeight: '700',
    color: DARK_THEME.accentText,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: DARK_THEME.bgBase,
    borderWidth: 1,
    borderColor: DARK_THEME.borderStrong,
  },
  inputFocused: {
    borderColor: DARK_THEME.accentPrimary,
    backgroundColor: DARK_THEME.bgCard,
  },
  inputError: {
    borderColor: DARK_THEME.dangerText,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontFamily: 'Source Sans 3',
    fontSize: 15,
    fontWeight: '500',
    color: DARK_THEME.textPrimary,
    paddingVertical: 10,
  },
  errorText: {
    marginTop: 5,
    marginLeft: 2,
    fontFamily: 'Source Sans 3',
    fontSize: 12,
    fontWeight: '500',
    color: DARK_THEME.dangerText,
  },
});
