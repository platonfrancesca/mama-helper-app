import { apiFetch } from '@/services/api-fetch';
import { throwIfNotOk } from '@/services/api-error';

export type Notification = {
    id: number;
    message: string;
    createdAt: string;
    read: boolean;
    reminderId: number;
    reminderTitle: string;
};

const API_URL = `${process.env.EXPO_PUBLIC_API_URL}/api/notifications`;

// Builds "?childId=1&read=false", skipping filters that aren't set
const toQuery = (params: Record<string, string | number | boolean | undefined>): string => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) {
            query.append(key, String(value));
        }
    }
    const text = query.toString();
    return text ? `?${text}` : '';
};

export const getNotifications = async (
    filters: { childId?: number; read?: boolean } = {}
): Promise<Notification[]> => {
    const response = await apiFetch(API_URL + toQuery(filters));

    await throwIfNotOk(response, 'Failed to fetch notifications');

    return await response.json();
};

export const getUnreadCount = async (childId?: number): Promise<number> => {
    const response = await apiFetch(`${API_URL}/unread-count` + toQuery({ childId }));

    await throwIfNotOk(response, 'Failed to fetch unread count');

    const body: { count: number } = await response.json();
    return body.count;
};

export const markAsRead = async (id: number): Promise<Notification> => {
    const response = await apiFetch(`${API_URL}/${id}/read`, { method: 'PATCH' });

    await throwIfNotOk(response, 'Failed to mark notification as read');

    return await response.json();
};

export const markAllAsRead = async (childId?: number): Promise<void> => {
    const response = await apiFetch(`${API_URL}/read-all` + toQuery({ childId }), { method: 'PATCH' });

    await throwIfNotOk(response, 'Failed to mark all notifications as read');
};

export const deleteNotification = async (id: number): Promise<void> => {
    const response = await apiFetch(`${API_URL}/${id}`, { method: 'DELETE' });

    await throwIfNotOk(response, 'Failed to delete notification');
};
