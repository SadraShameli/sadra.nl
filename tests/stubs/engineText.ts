import { ZodError } from 'zod';

import { errorMessage } from '~/lib/errorMessage';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';

export const ENGINE_TEXT = textIn(Locale.English, 'propEngine');

export const DUTCH_ENGINE_TEXT = textIn(Locale.Dutch, 'propEngine');

export const englishErrorText = errorTextIn(Locale.English);

export function englishOf(message: null | string | undefined): string {
    return message === null || message === undefined
        ? ''
        : englishErrorText(message);
}

export function inEnglish(run: () => unknown): () => void {
    return () => {
        try {
            run();
        } catch (error) {
            throw new Error(englishErrorText(thrownText(error)), {
                cause: error,
            });
        }
    };
}

function thrownText(error: unknown): string {
    return error instanceof ZodError
        ? error.issues.map((issue) => issue.message).join('\n')
        : errorMessage(error);
}
