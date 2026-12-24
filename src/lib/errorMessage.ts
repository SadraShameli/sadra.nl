import { ZodError } from 'zod';

export function errorMessage(error: unknown): string {
    if (error instanceof ZodError) {
        return error.issues.map(({ message }) => message).join(' ');
    }
    return error instanceof Error ? error.message : String(error);
}
