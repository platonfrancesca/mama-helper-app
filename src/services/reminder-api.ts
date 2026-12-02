export type Reminder = {
    id: number;
    title: string;
    description: string;
    time: string;
    notificationSent: boolean;
    child: {
        id: number;
        name: string;
    };
};

// Base URL comes from .env.local (see .env.example), e.g. http://<your-laptop-ip>:8080
const API_URL = `${process.env.EXPO_PUBLIC_API_URL}/api/reminders`;

export const getAllReminders = async (): Promise<Reminder[]> => {
    const response = await fetch(API_URL);

    if (!response.ok) {
        const errorMessage = await response.text();
        throw new Error(errorMessage || 'Failed to fetch all reminders');
    }

    return await response.json();
};

export const createReminder = async (
    reminder: {
        title: string;
        description: string;
        time: string;
        childId: number;
    }
): Promise<Reminder> => {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(reminder),
    });

    if (!response.ok) {
        const errorMessage = await response.text();
        throw new Error(errorMessage || 'Failed to create reminder');
    }

    return await response.json();
};