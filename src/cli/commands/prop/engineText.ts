import { ZodError } from 'zod';

import { errorMessage } from '~/lib/errorMessage';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { issueListText } from '~/lib/i18n/issueListText';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';

export const ENGINE_TEXT = textIn(Locale.English, 'propEngine');

export const englishErrorText = errorTextIn(Locale.English);

export function failureText(error: unknown): string {
    return error instanceof ZodError
        ? issueListText(error, englishErrorText)
        : englishErrorText(errorMessage(error));
}
