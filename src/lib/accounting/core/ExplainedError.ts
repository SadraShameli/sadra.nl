import { ZodError } from 'zod';

import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';

export const englishErrorText = errorTextIn(Locale.English);

export class ExplainedError extends Error {
    constructor(readonly explanation: string) {
        super(englishErrorText(explanation));
        this.name = 'ExplainedError';
    }
}

export function explanationOf(error: unknown): string {
    if (error instanceof ExplainedError) return error.explanation;
    if (error instanceof ZodError) {
        return error.issues
            .map(({ message, path }) =>
                path.length === 0 ? message : `${path.join('.')}: ${message}`,
            )
            .join('; ');
    }
    return error instanceof Error ? error.message : String(error);
}
