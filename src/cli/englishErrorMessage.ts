import { ZodError } from 'zod';

import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';

export function englishErrorMessage({
    cause,
    message,
}: Pick<Error, 'cause' | 'message'>): string {
    const translate = errorTextIn(Locale.English);
    return cause instanceof ZodError
        ? new ZodError(
              cause.issues.map((issue) => ({
                  ...issue,
                  message: translate(issue.message),
              })),
          ).message
        : translate(message);
}
