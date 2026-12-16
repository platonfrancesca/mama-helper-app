import { spacing, radius, fontSize, type ThemeColors, pressedOpacity } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { ChildForm } from '@/components/child-form';
import { Child, useChildren } from '@/contexts/children-context';
import { useReminders } from '@/contexts/reminders-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function EditChildScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  // Route params are always strings
  const { id } = useLocalSearchParams<{ id: string }>();
  const childId = Number(id);
  const { children, updateChild, removeChild } = useChildren();
  const { reloadReminders } = useReminders();
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const child = children.find((c) => c.id === childId);

  // Not loaded yet, or already deleted
  if (!child) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Child not found.</Text>
      </View>
    );
  }

  const handleSubmit = async (changes: Omit<Child, 'id'>) => {
    await updateChild(childId, changes);
    // Reminder cards show the child's name, so refresh them
    reloadReminders();
    router.back();
  };

  const deleteNow = async () => {
    try {
      setIsDeleting(true);
      await removeChild(childId);
      // Server deleted this child's reminders too
      reloadReminders();
      router.back();
    } catch (error) {
      console.error('Error while deleting child:', error);
      Alert.alert('Could not delete child', 'Please try again.');
      setIsDeleting(false);
    }
  };

  const confirmDelete = () => {
    Alert.alert(
      `Delete ${child.name}?`,
      'Their reminders and notifications will be deleted too.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: deleteNow },
      ]
    );
  };

  return (
    <ChildForm
      heading={`Edit ${child.name}`}
      subtitle="Change what you need and save."
      submitLabel="Save Changes"
      initialChild={child}
      onSubmit={handleSubmit}
    >
      <TouchableOpacity activeOpacity={pressedOpacity}
        style={[styles.deleteButton, isDeleting && { opacity: 0.6 }]}
        onPress={confirmDelete}
        disabled={isDeleting}
      >
        <Text style={styles.deleteText}>
          {isDeleting ? 'Deleting...' : 'Delete Child'}
        </Text>
      </TouchableOpacity>
    </ChildForm>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  deleteButton: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.danger,
    marginTop: spacing.md,
  },
  deleteText: {
    color: colors.danger,
    fontSize: fontSize.body,
    fontWeight: '600',
  },
  notFoundText: {
    fontSize: fontSize.body,
    color: colors.muted,
  },
});
