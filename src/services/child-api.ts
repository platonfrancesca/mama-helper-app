import { apiFetch } from '@/services/api-fetch';
import type { Child } from '@/contexts/children-context';
import { throwIfNotOk } from '@/services/api-error';

// Base URL comes from .env.local (see .env.example), e.g. http://<your-laptop-ip>:8080
const API_URL = `${process.env.EXPO_PUBLIC_API_URL}/api/child`;

const convertDateToIso = (date: string): string => {
    const [day, month, year] = date.split('.');
    return `${year}-${month}-${day}`;
}

export const createChild = async (child: Omit<Child, 'id'>): Promise<Child> => {
    const response = await apiFetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            ...child,
            dateOfBirth: convertDateToIso(child.dateOfBirth),
        }),
    });

    await throwIfNotOk(response, 'Failed to create child');

    return await response.json();
};

export const getAllChildren = async (): Promise<Child[]> => {
    const response = await apiFetch(API_URL);

    await throwIfNotOk(response, 'Failed to fetch all children');

    return await response.json();
};

// Same body as create; dateOfBirth comes from the form as dd.mm.yyyy
export const updateChild = async (id: number, child: Omit<Child, 'id'>): Promise<Child> => {
    const response = await apiFetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            ...child,
            dateOfBirth: convertDateToIso(child.dateOfBirth),
        }),
    });

    await throwIfNotOk(response, 'Failed to update child');

    return await response.json();
};

// Server also deletes the child's reminders and notifications
export const deleteChild = async (id: number): Promise<void> => {
    const response = await apiFetch(`${API_URL}/${id}`, { method: 'DELETE' });

    await throwIfNotOk(response, 'Failed to delete child');
};
