import { ReminderForm } from '@/components/reminder-form';
import { useReminders } from '@/contexts/reminders-context';
import type { NewReminder } from '@/services/reminder-api';
import { useRouter } from 'expo-router';

export default function AddReminderScreen() {
    const { addReminder } = useReminders();
    const router = useRouter();

    const handleSubmit = async (reminder: NewReminder) => {
        await addReminder(reminder);
        router.back();
    };

    return (
        <ReminderForm
            heading="Create a reminder 🌷"
            subtitle="A little reminder to make your day easier."
            submitLabel="Create Reminder"
            onSubmit={handleSubmit}
        />
    );
}
