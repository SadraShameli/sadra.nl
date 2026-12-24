import { ZodError } from 'zod';

import { type ErrorTextList, errorTextList } from '~/lib/i18n/ErrorText';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
import { withoutSecrets } from '~/lib/observability/Redaction';

export const englishErrorText = errorTextIn(Locale.English);

export class ExplainedError extends Error {
    constructor(
        readonly explanation: string,
        options?: ErrorOptions,
    ) {
        super(englishErrorText(explanation), options);
        this.name = 'ExplainedError';
    }
}

export function explanationOf(error: unknown): string {
    return error instanceof ExplainedError
        ? error.explanation
        : withoutSecrets(plainTextOf(error));
}

export function reasonOf(error: unknown): ErrorTextList {
    return errorTextList([explanationOf(error)], '');
}

function plainTextOf(error: unknown): string {
    if (error instanceof ZodError) {
        return error.issues
            .map(({ message, path }) =>
                path.length === 0 ? message : `${path.join('.')}: ${message}`,
            )
            .join('; ');
    }
    return error instanceof Error ? error.message : String(error);
}
