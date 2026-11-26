import {
    createReminder as createReminderApi,
    getAllReminders,
    Reminder
} from '@/app/services/reminder-api';
import { createContext, useContext, useEffect, useState } from 'react';

type RemindersContextType = {
    reminders: Reminder[];
    addReminder: (reminder: {
        title: string;
        description: string;
        time: string;
        childId: number;
    }) => Promise<Reminder>;
};

const RemindersContext = createContext<RemindersContextType | undefined>(
    undefined
);

export function RemindersProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const [reminderList, setReminderList] = useState<Reminder[]>([]);

    useEffect(() => {
        const loadReminders = async () => {
            try {
                const savedReminders = await getAllReminders();
                setReminderList(savedReminders);
            } catch (error) {
                console.error('Error loading reminders:', error);
            }
        };

        loadReminders();
    }, []);

    const addReminder = async (reminder: {
        title: string;
        description: string;
        time: string;
        childId: number;
    }) => {
        const savedReminder = await createReminderApi(reminder);

        setReminderList((currentReminders) => [
            ...currentReminders,
            savedReminder,
        ]);

        return savedReminder;
    };

    return (
        <RemindersContext.Provider
            value={{ reminders: reminderList, addReminder }}>
            {children}
        </RemindersContext.Provider>
    );
}

export function useReminders() {
    const context = useContext(RemindersContext);

    if (!context) {
        throw new Error('useReminders must be used inside RemindersProvider');
    }

    return context;
}