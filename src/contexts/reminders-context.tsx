import { syncReminderNotifications } from '@/services/local-notifications';
import {
    createReminder as createReminderApi,
    deleteReminder as deleteReminderApi,
    getAllReminders,
    markReminderDone,
    NewReminder,
    Reminder,
    unmarkReminderDone,
    updateReminder as updateReminderApi
} from '@/services/reminder-api';
import { isDoneOn, withDone } from '@/utils/reminder-done';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

type RemindersContextType = {
    reminders: Reminder[];
    loading: boolean;
    error: string | null;
    addReminder: (reminder: NewReminder) => Promise<Reminder>;
    updateReminder: (id: number, reminder: NewReminder) => Promise<Reminder>;
    removeReminder: (id: number) => Promise<void>;
    toggleDone: (reminder: Reminder, date: string) => Promise<void>;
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

    // true until the first load finishes, so screens don't show "empty" too early
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Also used after a child changes: reminders carry the child's data
    // State is set in the promise callbacks, after the request finishes
    const reloadReminders = useCallback(
      () =>
        getAllReminders()
          .then((list) => {
            setReminderList(list);
            setError(null);
          })
          .catch((e) => {
            console.error('Error loading reminders:', e);
            setError(e instanceof Error ? e.message : 'Unknown error');
          })
          .finally(() => setLoading(false)),
      []
    );

    useEffect(() => {
        reloadReminders();
    }, [reloadReminders]);

    // Keep the phone's scheduled notifications in step with the list.
    // Skip while loading or after a failed load: the list isn't real then, and
    // syncing it would cancel notifications that are still wanted.
    useEffect(() => {
        if (!loading && !error) {
            syncReminderNotifications(reminderList);
        }
    }, [loading, error, reminderList]);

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

    // Optimistic update: flip the tick in state first so it shows straight away,
    // then tell the server. If that fails, undo only our own change (not a saved
    // copy of the list, which could erase a reload that happened meanwhile) and
    // rethrow so the screen can show the error. The list change also re-syncs
    // local notifications through the effect above.
    const toggleDone = async (reminder: Reminder, date: string) => {
        const done = !isDoneOn(reminder, date);
        const setDone = (value: boolean) =>
            setReminderList((currentReminders) =>
                currentReminders.map((r) =>
                    r.id === reminder.id ? withDone(r, date, value) : r
                )
            );

        setDone(done);
        try {
            if (done) {
                await markReminderDone(reminder.id, date);
            } else {
                await unmarkReminderDone(reminder.id, date);
            }
        } catch (e) {
            setDone(!done);
            throw e;
        }
    };

    return (
        <RemindersContext.Provider
            value={{ reminders: reminderList, loading, error, addReminder, updateReminder, removeReminder, toggleDone, reloadReminders }}>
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