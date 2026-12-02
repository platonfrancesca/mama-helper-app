import type { Child } from '@/contexts/children-context';

// Base URL comes from .env.local (see .env.example), e.g. http://<your-laptop-ip>:8080
const API_URL = `${process.env.EXPO_PUBLIC_API_URL}/api/child`;

const convertDateToIso = (date: string): string => {
    const [day, month, year] = date.split('.');
    return `${year}-${month}-${day}`;
}

export const createChild = async (child: Omit<Child, 'id'>): Promise<Child> => {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            ...child,
            dateOfBirth: convertDateToIso(child.dateOfBirth),
        }),
    });

    if (!response.ok) {
        const errorMessage = await response.text();
        throw new Error(errorMessage || 'Failed to create child');
    }

    return await response.json();
};

export const getAllChildren = async (): Promise<Child[]> => {
    const response = await fetch(API_URL);

    if (!response.ok) {
        const errorMessage = await response.text();
        throw new Error(errorMessage || 'Failed to fetch all children');
    }

    return await response.json();
};