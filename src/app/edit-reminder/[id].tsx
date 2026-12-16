import { spacing, radius, fontSize, type ThemeColors, pressedOpacity } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { DoneHistory } from '@/components/done-history';
import { ReminderForm } from '@/components/reminder-form';
import { useReminders } from '@/contexts/reminders-context';
import type { NewReminder } from '@/services/reminder-api';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function EditReminderScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
    // Route params are always strings
    const { id } = useLocalSearchParams<{ id: string }>();
    const reminderId = Number(id);
    const { reminders, updateReminder, removeReminder } = useReminders();
    const router = useRouter();
    const [isDeleting, setIsDeleting] = useState(false);

    const reminder = reminders.find((r) => r.id === reminderId);

    // Not loaded yet, or already deleted
    if (!reminder) {
        return (
            <View style={styles.notFound}>
                <Text style={styles.notFoundText}>Reminder not found.</Text>
            </View>
        );
    }

    const handleSubmit = async (changes: NewReminder) => {
        await updateReminder(reminderId, changes);
        router.back();
    };

    const deleteNow = async () => {
        try {
            setIsDeleting(true);
            await removeReminder(reminderId);
            router.back();
        } catch (error) {
            console.error('Error while deleting reminder:', error);
            Alert.alert('Could not delete reminder', 'Please try again.');
            setIsDeleting(false);
        }
    };

    const confirmDelete = () => {
        Alert.alert(
            'Delete reminder?',
            `"${reminder.title}" and its notifications will be removed.`,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: deleteNow },
            ]
        );
    };

    return (
        <ReminderForm
            heading="Edit reminder"
            subtitle="Change what you need and save."
            submitLabel="Save Changes"
            initialReminder={reminder}
            onSubmit={handleSubmit}
        >
            {/* A one-off reminder has only one day, so a history adds nothing */}
            {reminder.repeat !== 'NONE' && <DoneHistory reminder={reminder} />}

            <TouchableOpacity activeOpacity={pressedOpacity}
                style={[styles.deleteButton, isDeleting && { opacity: 0.6 }]}
                onPress={confirmDelete}
                disabled={isDeleting}
            >
                <Text style={styles.deleteText}>
                    {isDeleting ? 'Deleting...' : 'Delete Reminder'}
                </Text>
            </TouchableOpacity>
        </ReminderForm>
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
