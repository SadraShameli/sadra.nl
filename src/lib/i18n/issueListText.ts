import { type ZodError } from 'zod';

import { type TranslateErrorText } from './ErrorText';

const JSON_INDENT = 2;

export function issueListText(
    { issues }: ZodError,
    translate: TranslateErrorText,
): string {
    return JSON.stringify(
        issues.map((issue) => ({
            ...issue,
            message: translate(issue.message),
        })),
        null,
        JSON_INDENT,
    );
}
