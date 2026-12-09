import { apiFetch } from '@/services/api-fetch';
import { throwIfNotOk } from '@/services/api-error';

export type RepeatPattern = 'NONE' | 'DAILY' | 'WEEKLY';

export type DayOfWeek =
    | 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY'
    | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';

export type Reminder = {
    id: number;
    title: string;
    description: string;
    // Next occurrence for repeating reminders
    time: string;
    notificationSent: boolean;
    child: {
        id: number;
        name: string;
    };
    repeat: RepeatPattern;
    days: DayOfWeek[];
    endDate: string | null;
    // How long before `time` the parent is notified (0 = at the time)
    notifyMinutesBefore: number;
    // Days this reminder was marked done ("yyyy-MM-dd"), last 7 days up to today
    completedDates: string[];
};

export type NewReminder = {
    title: string;
    description: string;
    time: string;
    childId: number;
    repeat?: RepeatPattern;
    days?: DayOfWeek[];
    endDate?: string;
    notifyMinutesBefore?: number;
};

// Base URL comes from .env.local (see .env.example), e.g. http://<your-laptop-ip>:8080
const API_URL = `${process.env.EXPO_PUBLIC_API_URL}/api/reminders`;

export const getAllReminders = async (): Promise<Reminder[]> => {
    const response = await apiFetch(API_URL);

    await throwIfNotOk(response, 'Failed to fetch all reminders');

    return await response.json();
};

export const createReminder = async (reminder: NewReminder): Promise<Reminder> => {
    const response = await apiFetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(reminder),
    });

    await throwIfNotOk(response, 'Failed to create reminder');

    return await response.json();
};

export const updateReminder = async (id: number, reminder: NewReminder): Promise<Reminder> => {
    const response = await apiFetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(reminder),
    });

    await throwIfNotOk(response, 'Failed to update reminder');

    return await response.json();
};

// Returns 204 with no body, so nothing to parse
export const deleteReminder = async (id: number): Promise<void> => {
    const response = await apiFetch(`${API_URL}/${id}`, { method: 'DELETE' });

    await throwIfNotOk(response, 'Failed to delete reminder');
};

// date is "yyyy-MM-dd". Both calls are idempotent and return 204 with no body.
export const markReminderDone = async (id: number, date: string): Promise<void> => {
    const response = await apiFetch(`${API_URL}/${id}/completions/${date}`, { method: 'PUT' });

    await throwIfNotOk(response, 'Failed to mark reminder as done');
};

export const unmarkReminderDone = async (id: number, date: string): Promise<void> => {
    const response = await apiFetch(`${API_URL}/${id}/completions/${date}`, { method: 'DELETE' });

    await throwIfNotOk(response, 'Failed to mark reminder as not done');
};
