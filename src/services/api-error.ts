// Error body the backend sends (Spring ProblemDetail)
type ProblemDetail = {
    title?: string;
    status?: number;
    detail?: string;
    errors?: Record<string, string>;
};

export class ApiError extends Error {
    status: number;
    fieldErrors: Record<string, string>;

    constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.fieldErrors = fieldErrors;
    }
}

export const throwIfNotOk = async (response: Response, fallbackMessage: string): Promise<void> => {
    if (response.ok) {
        return;
    }

    let problem: ProblemDetail = {};
    try {
        problem = await response.json();
    } catch {
        // Body wasn't JSON, use the fallback message
    }

    throw new ApiError(
        problem.detail || fallbackMessage,
        response.status,
        problem.errors ?? {},
    );
};
