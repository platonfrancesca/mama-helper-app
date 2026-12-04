import { colors } from '@/constants/theme';
import type { Child } from '@/contexts/children-context';
import { ApiError } from '@/services/api-error';
import { toFormDate } from '@/utils/dates';
import { useState } from 'react';
import {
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
  const [name, setName] = useState(initialChild?.name ?? '');
  const [dateOfBirth, setDateOfBirth] = useState(
    initialChild ? toFormDate(initialChild.dateOfBirth) : ''
  );
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const isValidDate = (date: string) => {
    const dateRegex = /^(\d{2})\.(\d{2})\.(\d{4})$/;

    const match = date.match(dateRegex);

    if (!match) {
      return false;
    }

    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);

    const parsedDate = new Date(year, month - 1, day);

    const isRealDate =
      parsedDate.getFullYear() === year &&
      parsedDate.getMonth() === month - 1 &&
      parsedDate.getDate() === day;

    if (!isRealDate) {
      return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return parsedDate <= today;
  };

  const validateForm = (name: string, date: string) => {
    setError('');

    if (!name.trim()) {
      setError("Please enter child's name.");
      return false;
    }

    if (!date.trim()) {
      setError("Please enter child's date of birth.");
      return false;
    }

    if (!isValidDate(date.trim())) {
      setError("Please enter a valid date in DD.MM.YYYY format.");
      return false;
    }

    return true;
  }

  const handleSave = async () => {
    if (!validateForm(name.trim(), dateOfBirth.trim())) {
      return;
    }

    try {
      setIsSaving(true);

      await onSubmit({
        name: name.trim(),
        dateOfBirth: dateOfBirth.trim(),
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
      <TextInput
        style={styles.input}
        placeholder="DD.MM.YYYY"
        placeholderTextColor={colors.muted}
        value={dateOfBirth}
        onChangeText={(text) => {
          setDateOfBirth(text);
          setError('');
          setFieldErrors(({ dateOfBirth, ...rest }) => rest);
        }}
      />
      {fieldErrors.dateOfBirth ? <Text style={styles.error}>{fieldErrors.dateOfBirth}</Text> : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 24,
    paddingTop: 80,
  },
  title: {
    fontSize: 27,
    fontWeight: '600',
    color: colors.primary,
  },
  subtitle: {
    fontSize: 15,
    color: colors.muted,
    marginTop: 10,
    marginBottom: 35,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 10,
    marginTop: 20,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
    color: colors.primary,
  },
  button: {
    backgroundColor: colors.secondary,
    padding: 17,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 40,
  },
  buttonText: {
    color: colors.onPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    marginTop: 10,
  },
});
