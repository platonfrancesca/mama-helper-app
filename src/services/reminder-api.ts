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
};

export type NewReminder = {
    title: string;
    description: string;
    time: string;
    childId: number;
    repeat?: RepeatPattern;
    days?: DayOfWeek[];
    endDate?: string;
};

// Base URL comes from .env.local (see .env.example), e.g. http://<your-laptop-ip>:8080
const API_URL = `${process.env.EXPO_PUBLIC_API_URL}/api/reminders`;

export const getAllReminders = async (): Promise<Reminder[]> => {
    const response = await fetch(API_URL);

    await throwIfNotOk(response, 'Failed to fetch all reminders');

    return await response.json();
};

export const createReminder = async (reminder: NewReminder): Promise<Reminder> => {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(reminder),
    });

    await throwIfNotOk(response, 'Failed to create reminder');

    return await response.json();
};