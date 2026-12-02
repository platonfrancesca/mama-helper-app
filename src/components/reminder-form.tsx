import { useChildren } from '@/contexts/children-context';
import { ApiError } from '@/services/api-error';
import type {
    DayOfWeek,
    NewReminder,
    Reminder,
    RepeatPattern
} from '@/services/reminder-api';
import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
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

// "2026-12-03" in local time
const toIsoDate = (date: Date): string =>
    [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
    ].join('-');

// "2026-12-03" as local midnight (new Date("2026-12-03") would be UTC)
const fromIsoDate = (value: string): Date => {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
};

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
            });
        } catch (error) {
            console.error('Error while saving reminder:', error);
            if (error instanceof ApiError) {
                setError(
                    error.fieldErrors.daysMatchRepeat
                    ?? error.fieldErrors.endDateValid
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
                placeholderTextColor="#A49A8D"
                value={title}
                onChangeText={setTitle}
            />

            <Text style={styles.label}>Description (optional)</Text>
            <TextInput
                style={[styles.input, styles.descriptionInput]}
                placeholder="Add some details..."
                placeholderTextColor="#A49A8D"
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
                accentColor="#71866B"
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
                accentColor="#71866B"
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
                                accentColor="#71866B"
                                onValueChange={(event, date) => {
                                    setEndDate(date);
                                    setError('');
                                }}
                            />
                        </View>
                    )}
                </>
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

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F7F3EA',
        padding: 24,
        paddingTop: 80,
    },
    content: {
        padding: 24,
        paddingTop: 80,
        paddingBottom: 50,
    },
    title: {
        fontSize: 27,
        fontWeight: '600',
        color: '#536B55',
    },
    subtitle: {
        fontSize: 15,
        color: '#887F73',
        marginTop: 10,
        marginBottom: 25,
    },
    label: {
        fontSize: 15,
        fontWeight: '600',
        color: '#536B55',
        marginBottom: 10,
        marginTop: 20,
    },
    input: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 16,
        fontSize: 16,
        color: '#536B55',
    },
    descriptionInput: {
        minHeight: 90,
        textAlignVertical: 'top',
    },
    childOption: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 16,
        marginBottom: 10,
    },
    chipRow: {
        flexDirection: 'row',
        gap: 8,
    },
    chip: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        paddingVertical: 12,
        paddingHorizontal: 16,
    },
    dayRow: {
        flexWrap: 'wrap',
        marginTop: 12,
    },
    dayChip: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        paddingVertical: 10,
        paddingHorizontal: 12,
    },
    dayText: {
        fontSize: 14,
        color: '#536B55',
    },
    selectedChild: {
        borderWidth: 2,
        borderColor: '#71866B',
        backgroundColor: '#DCE5D8',
    },
    childText: {
        fontSize: 16,
        color: '#536B55',
    },
    cardText: {
        fontSize: 14,
        color: '#938A7F',
    },
    button: {
        backgroundColor: '#71866B',
        padding: 17,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: 30,
        marginBottom: 20,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    error: {
        color: '#C0392B',
        fontSize: 14,
        marginTop: 10,
    },
});