import { fontSize, radius, spacing, type ThemeColors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useChildren } from '@/contexts/children-context';
import { ApiError } from '@/services/api-error';
import type {
    DayOfWeek,
    NewReminder,
    Reminder,
    RepeatPattern
} from '@/services/reminder-api';
import { fromIsoDate, toIsoDate } from '@/utils/dates';
import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useMemo, useState } from 'react';
import {
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

const REPEAT_OPTIONS: { value: RepeatPattern; label: string }[] = [
    { value: 'NONE', label: 'Once' },
    { value: 'DAILY', label: 'Every day' },
    { value: 'WEEKLY', label: 'Weekly' },
];

const WEEK_DAYS: { value: DayOfWeek; label: string }[] = [
    { value: 'MONDAY', label: 'Mon' },
    { value: 'TUESDAY', label: 'Tue' },
    { value: 'WEDNESDAY', label: 'Wed' },
    { value: 'THURSDAY', label: 'Thu' },
    { value: 'FRIDAY', label: 'Fri' },
    { value: 'SATURDAY', label: 'Sat' },
    { value: 'SUNDAY', label: 'Sun' },
];

// Same list the backend accepts. 10 is the default, as before this choice existed.
const NOTIFY_OPTIONS: { value: number; label: string }[] = [
    { value: 0, label: 'At time' },
    { value: 5, label: '5 min' },
    { value: 10, label: '10 min' },
    { value: 15, label: '15 min' },
    { value: 30, label: '30 min' },
    { value: 60, label: '1 hour' },
];

type ReminderFormProps = {
    heading: string;
    subtitle: string;
    submitLabel: string;
    // Prefills the fields when editing
    initialReminder?: Reminder;
    onSubmit: (reminder: NewReminder) => Promise<void>;
    // Extra content under the form, e.g. a Delete button
    children?: React.ReactNode;
};

export function ReminderForm({
    heading,
    subtitle,
    submitLabel,
    initialReminder,
    onSubmit,
    children: footer,
}: ReminderFormProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
    const { children } = useChildren();

    // Date-time without offset is parsed as local time
    const initialTime = initialReminder ? new Date(initialReminder.time) : new Date();

    const [title, setTitle] = useState(initialReminder?.title ?? '');
    const [description, setDescription] = useState(initialReminder?.description ?? '');
    const [selectedChildId, setSelectedChildId] = useState<number | null>(
        initialReminder?.child.id ?? null
    );
    const [error, setError] = useState('');

    const [selectedDate, setSelectedDate] = useState(initialTime);
    const [selectedTime, setSelectedTime] = useState(initialTime);
    const [repeat, setRepeat] = useState<RepeatPattern>(initialReminder?.repeat ?? 'NONE');
    const [days, setDays] = useState<DayOfWeek[]>(initialReminder?.days ?? []);
    const [hasEndDate, setHasEndDate] = useState(!!initialReminder?.endDate);
    const [endDate, setEndDate] = useState(
        initialReminder?.endDate ? fromIsoDate(initialReminder.endDate) : new Date()
    );

    const [notifyMinutesBefore, setNotifyMinutesBefore] = useState(
        initialReminder?.notifyMinutesBefore ?? 10
    );

    const toggleDay = (day: DayOfWeek) => {
        setDays((current) =>
            current.includes(day)
                ? current.filter((d) => d !== day)
                : [...current, day]
        );
        setError('');
    };

    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        if (!title.trim()) {
            setError('Please enter a reminder title.');
            return;
        }

        if (!selectedChildId) {
            setError('Please select a child.');
            return;
        }

        if (repeat === 'WEEKLY' && days.length === 0) {
            setError('Please pick at least one day.');
            return;
        }

        const sendEndDate = repeat !== 'NONE' && hasEndDate;

        if (sendEndDate && toIsoDate(endDate) < toIsoDate(selectedDate)) {
            setError('The end date can’t be before the start date.');
            return;
        }

        try {
            setIsSaving(true);
            setError('');

            const dateTime = new Date(selectedDate);
            dateTime.setHours(
                selectedTime.getHours(),
                selectedTime.getMinutes(),
                0,
                0
            );

            const formattedTime = toIsoDate(dateTime) + 'T' + [
                String(dateTime.getHours()).padStart(2, '0'),
                String(dateTime.getMinutes()).padStart(2, '0'),
                '00',
            ].join(':');

            await onSubmit({
                title: title.trim(),
                description: description.trim(),
                time: formattedTime,
                childId: selectedChildId,
                repeat,
                // Only weekly reminders may have days
                days: repeat === 'WEEKLY' ? days : [],
                endDate: sendEndDate ? toIsoDate(endDate) : undefined,
                notifyMinutesBefore,
            });
        } catch (error) {
            console.error('Error while saving reminder:', error);
            if (error instanceof ApiError) {
                setError(
                    error.fieldErrors.daysMatchRepeat
                    ?? error.fieldErrors.endDateValid
                    ?? error.fieldErrors.notifyMinutesBeforeValid
                    ?? error.message
                );
            } else {
                setError('Could not save reminder. Please try again.');
            }
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
        >
            <Text style={styles.title}>{heading}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>

            <Text style={styles.label}>Title</Text>
            <TextInput
                style={styles.input}
                placeholder="What do you need to remember?"
                placeholderTextColor={colors.muted}
                value={title}
                onChangeText={setTitle}
            />

            <Text style={styles.label}>Description (optional)</Text>
            <TextInput
                style={[styles.input, styles.descriptionInput]}
                placeholder="Add some details..."
                placeholderTextColor={colors.muted}
                value={description}
                onChangeText={setDescription}
                multiline
            />

            <Text style={styles.label}>For which child?</Text>

            {children.length === 0 ? (
                <Text style={styles.cardText}>
                    Please add a child profile first.
                </Text>
            ) : (
                children.map((child) => (
                    <TouchableOpacity
                        key={child.id}
                        style={[
                            styles.childOption,
                            selectedChildId === child.id && styles.selectedChild,
                        ]}
                        onPress={() => setSelectedChildId(child.id)}
                    >
                        <Text style={styles.childText}>
                            {child.name}
                        </Text>
                    </TouchableOpacity>
                ))
            )}

            <Text style={styles.label}>Date</Text>

            <DateTimePicker
                value={selectedDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'compact' : 'default'}
                presentation="inline"
                accentColor={colors.secondary}
                onValueChange={(event, date) => {
                    setSelectedDate(date);
                }}
            />

            <Text style={styles.label}>Time</Text>

            <DateTimePicker
                value={selectedTime}
                mode="time"
                display={Platform.OS === 'ios' ? 'compact' : 'default'}
                presentation="inline"
                accentColor={colors.secondary}
                onValueChange={(event, time) => {
                    setSelectedTime(time);
                }}
            />

            <Text style={styles.label}>Repeat</Text>
            <View style={styles.chipRow}>
                {REPEAT_OPTIONS.map((option) => (
                    <TouchableOpacity
                        key={option.value}
                        style={[
                            styles.chip,
                            repeat === option.value && styles.selectedChild,
                        ]}
                        onPress={() => setRepeat(option.value)}
                    >
                        <Text style={styles.childText}>{option.label}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {repeat === 'WEEKLY' && (
                <View style={[styles.chipRow, styles.dayRow]}>
                    {WEEK_DAYS.map((day) => (
                        <TouchableOpacity
                            key={day.value}
                            style={[
                                styles.dayChip,
                                days.includes(day.value) && styles.selectedChild,
                            ]}
                            onPress={() => toggleDay(day.value)}
                        >
                            <Text style={styles.dayText}>{day.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            {repeat !== 'NONE' && (
                <>
                    <Text style={styles.label}>Ends</Text>
                    <View style={styles.chipRow}>
                        <TouchableOpacity
                            style={[styles.chip, !hasEndDate && styles.selectedChild]}
                            onPress={() => setHasEndDate(false)}
                        >
                            <Text style={styles.childText}>Never</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.chip, hasEndDate && styles.selectedChild]}
                            onPress={() => setHasEndDate(true)}
                        >
                            <Text style={styles.childText}>On a date</Text>
                        </TouchableOpacity>
                    </View>

                    {hasEndDate && (
                        <View style={styles.dayRow}>
                            <DateTimePicker
                                value={endDate}
                                mode="date"
                                display={Platform.OS === 'ios' ? 'compact' : 'default'}
                                presentation="inline"
                                accentColor={colors.secondary}
                                onValueChange={(event, date) => {
                                    setEndDate(date);
                                    setError('');
                                }}
                            />
                        </View>
                    )}
                </>
            )}

            <Text style={styles.label}>Notify me</Text>
            <View style={[styles.chipRow, styles.wrapRow]}>
                {NOTIFY_OPTIONS.map((option) => (
                    <TouchableOpacity
                        key={option.value}
                        style={[
                            styles.dayChip,
                            notifyMinutesBefore === option.value && styles.selectedChild,
                        ]}
                        onPress={() => setNotifyMinutesBefore(option.value)}
                    >
                        <Text style={styles.dayText}>{option.label}</Text>
                    </TouchableOpacity>
                ))}
            </View>
            {notifyMinutesBefore > 0 && (
                <Text style={styles.hint}>before the reminder</Text>
            )}

            <TouchableOpacity
                style={[
                    styles.button,
                    isSaving && { opacity: 0.6 },
                ]}
                onPress={handleSave}
                disabled={isSaving}
            >
                <Text style={styles.buttonText}>
                    {isSaving ? 'Saving...' : submitLabel}
                </Text>
            </TouchableOpacity>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            {footer}
        </ScrollView>
    );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        padding: spacing.xl,
        paddingTop: spacing.sm, // space under the navigation bar
    },
    content: {
        padding: spacing.xl,
        paddingTop: spacing.xl, // space under the navigation bar
        paddingBottom: 50,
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
        marginBottom: spacing.xxl,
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
    descriptionInput: {
        minHeight: 90,
        textAlignVertical: 'top',
    },
    childOption: {
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        padding: spacing.lg,
        marginBottom: spacing.md,
    },
    chipRow: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    chip: {
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
    },
    dayRow: {
        flexWrap: 'wrap',
        marginTop: spacing.md,
    },
    wrapRow: {
        flexWrap: 'wrap',
    },
    hint: {
        fontSize: fontSize.caption,
        color: colors.muted,
        marginTop: spacing.sm,
    },
    dayChip: {
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.md,
    },
    dayText: {
        fontSize: fontSize.caption,
        color: colors.primary,
    },
    selectedChild: {
        borderWidth: 2,
        borderColor: colors.secondary,
        backgroundColor: colors.primaryTint,
    },
    childText: {
        fontSize: fontSize.body,
        color: colors.primary,
    },
    cardText: {
        fontSize: fontSize.caption,
        color: colors.muted,
    },
    button: {
        backgroundColor: colors.secondary,
        padding: spacing.lg,
        borderRadius: radius.lg,
        alignItems: 'center',
        marginTop: spacing.xxl,
        marginBottom: spacing.xl,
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