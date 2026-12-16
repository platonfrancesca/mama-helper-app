import { spacing, radius, fontSize, type ThemeColors, pressedOpacity } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Child } from '@/contexts/children-context';
import { ApiError } from '@/services/api-error';
import { fromIsoDate, toFormDate, toIsoDate } from '@/utils/dates';
import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useMemo, useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type ChildFormProps = {
  heading: string;
  subtitle: string;
  submitLabel: string;
  // Prefills the fields when editing
  initialChild?: Child;
  onSubmit: (child: Omit<Child, 'id'>) => Promise<void>;
  // Extra content under the form, e.g. a Delete button
  children?: React.ReactNode;
};

export function ChildForm({
  heading,
  subtitle,
  submitLabel,
  initialChild,
  onSubmit,
  children: footer,
}: ChildFormProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [name, setName] = useState(initialChild?.name ?? '');
  // A real Date for the calendar; today for a new child
  const [birthDate, setBirthDate] = useState<Date>(
    initialChild ? fromIsoDate(initialChild.dateOfBirth) : new Date()
  );
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  // The calendar can only give a real, past date, so only the name needs checking
  const validateForm = (name: string) => {
    setError('');

    if (!name.trim()) {
      setError("Please enter child's name.");
      return false;
    }

    return true;
  }

  const handleSave = async () => {
    if (!validateForm(name.trim())) {
      return;
    }

    try {
      setIsSaving(true);

      await onSubmit({
        name: name.trim(),
        // The API expects "17.05.2024"
        dateOfBirth: toFormDate(toIsoDate(birthDate)),
      });
    } catch (error) {
      console.error('Error while saving child: ', error);

      if (error instanceof ApiError) {
        setFieldErrors(error.fieldErrors);
        setError(error.message);
      } else {
        setError('Could not save child. Please try again');
      }

    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{heading}</Text>

      <Text style={styles.subtitle}>{subtitle}</Text>

      <Text style={styles.label}>Child’s name</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter name"
        placeholderTextColor={colors.muted}
        value={name}
        onChangeText={(text) => {
          setName(text);
          setError('');
          setFieldErrors(({ name, ...rest }) => rest);
        }}
      />
      {fieldErrors.name ? <Text style={styles.error}>{fieldErrors.name}</Text> : null}

      <Text style={styles.label}>Date of birth</Text>
      <View style={styles.dateRow}>
        <DateTimePicker
          value={birthDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'compact' : 'default'}
          presentation="inline"
          maximumDate={new Date()}
          accentColor={colors.secondary}
          onValueChange={(event, date) => {
            setBirthDate(date);
            setError('');
            setFieldErrors(({ dateOfBirth, ...rest }) => rest);
          }}
        />
      </View>
      {fieldErrors.dateOfBirth ? <Text style={styles.error}>{fieldErrors.dateOfBirth}</Text> : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity activeOpacity={pressedOpacity}
        style={[
          styles.button,
          isSaving && { opacity: 0.6 }
        ]}
        onPress={handleSave}
        disabled={isSaving}
      >
        <Text style={styles.buttonText}>
          {isSaving ? 'Saving...' : submitLabel}
        </Text>
      </TouchableOpacity>

      {footer}
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.xl,
    paddingTop: spacing.xl, // space under the navigation bar
  },
  title: {
    fontSize: fontSize.title,
    fontWeight: '600',
    color: colors.primary,
  },
  subtitle: {
    fontSize: fontSize.body,
    color: colors.muted,
    marginTop: spacing.md,
    marginBottom: spacing.xxxl,
  },
  label: {
    fontSize: fontSize.body,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: spacing.md,
    marginTop: spacing.xl,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    fontSize: fontSize.body,
    color: colors.primary,
  },
  dateRow: {
    alignItems: 'flex-start', // keep the compact iOS picker its natural size
  },
  button: {
    backgroundColor: colors.secondary,
    padding: spacing.lg,
    borderRadius: radius.lg,
    alignItems: 'center',
    marginTop: spacing.xxxl,
  },
  buttonText: {
    color: colors.onPrimary,
    fontSize: fontSize.body,
    fontWeight: '600',
  },
  error: {
    color: colors.danger,
    fontSize: fontSize.caption,
    marginTop: spacing.md,
  },
});
