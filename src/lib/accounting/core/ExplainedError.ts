import { ZodError } from 'zod';

import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { issueListText } from '~/lib/i18n/issueListText';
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
    if (error instanceof ZodError)
        return issueListText(error, englishErrorText);
    return error instanceof Error ? error.message : String(error);
}
