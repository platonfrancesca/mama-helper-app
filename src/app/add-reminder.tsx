import { useChildren } from '@/contexts/children-context';
import { useReminders } from '@/contexts/reminders-context';
import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity
} from 'react-native';

export default function AddReminderScreen() {
    const { children } = useChildren();
    const { addReminder } = useReminders();
    const router = useRouter();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [selectedChildId, setSelectedChildId] = useState<number | null>(null);
    const [error, setError] = useState('');

    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedTime, setSelectedTime] = useState(new Date());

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

            const formattedTime = [
                dateTime.getFullYear(),
                String(dateTime.getMonth() + 1).padStart(2, '0'),
                String(dateTime.getDate()).padStart(2, '0'),
            ].join('-') + 'T' + [
                String(dateTime.getHours()).padStart(2, '0'),
                String(dateTime.getMinutes()).padStart(2, '0'),
                '00',
            ].join(':');

            await addReminder({
                title: title.trim(),
                description: description.trim(),
                time: formattedTime,
                childId: selectedChildId,
            });

            router.back();
        } catch (error) {
            console.error('Error while saving reminder:', error);
            setError('Could not save reminder. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
        >
            <Text style={styles.title}>Create a reminder 🌷</Text>
            <Text style={styles.subtitle}>
                A little reminder to make your day easier.
            </Text>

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

            <TouchableOpacity
                style={[
                    styles.button,
                    isSaving && { opacity: 0.6 },
                ]}
                onPress={handleSave}
                disabled={isSaving}
            >
                <Text style={styles.buttonText}>
                    {isSaving ? 'Saving...' : 'Create Reminder'}
                </Text>
            </TouchableOpacity>

            {error ? <Text style={styles.error}>{error}</Text> : null}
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