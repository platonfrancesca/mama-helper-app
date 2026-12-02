import {
    createReminder as createReminderApi,
    deleteReminder as deleteReminderApi,
    getAllReminders,
    NewReminder,
    Reminder,
    updateReminder as updateReminderApi
} from '@/services/reminder-api';
import { createContext, useContext, useEffect, useState } from 'react';

type RemindersContextType = {
    reminders: Reminder[];
    addReminder: (reminder: NewReminder) => Promise<Reminder>;
    updateReminder: (id: number, reminder: NewReminder) => Promise<Reminder>;
    removeReminder: (id: number) => Promise<void>;
    reloadReminders: () => Promise<void>;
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

    // After a child changes: reminders carry the child's data
    const reloadReminders = async () => {
        try {
            setReminderList(await getAllReminders());
        } catch (error) {
            console.error('Error reloading reminders:', error);
        }
    };

    const addReminder = async (reminder: NewReminder) => {
        const savedReminder = await createReminderApi(reminder);

        setReminderList((currentReminders) => [
            ...currentReminders,
            savedReminder,
        ]);

        return savedReminder;
    };

    const updateReminder = async (id: number, reminder: NewReminder) => {
        const updatedReminder = await updateReminderApi(id, reminder);

        // Use the server's copy: it recalculates time for repeating reminders
        setReminderList((currentReminders) =>
            currentReminders.map((r) => (r.id === id ? updatedReminder : r))
        );

        return updatedReminder;
    };

    const removeReminder = async (id: number) => {
        await deleteReminderApi(id);

        setReminderList((currentReminders) =>
            currentReminders.filter((r) => r.id !== id)
        );
    };

    return (
        <RemindersContext.Provider
            value={{ reminders: reminderList, addReminder, updateReminder, removeReminder, reloadReminders }}>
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