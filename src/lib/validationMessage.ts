import { type ZodError } from 'zod';

import { errorText, type TranslateErrorText } from '~/lib/i18n/ErrorText';

const MAX_LISTED_ISSUES = 3;
const GENERIC_MESSAGE = /^(?:Invalid|Too big|Too small|Unrecognized)\b/;

export function unreadableValuesText(error: ZodError): null | string {
    const texts = new Set(
        error.issues
            .map(unreadableValueText)
            .filter((text) => text !== undefined),
    );
    return texts.size === 0
        ? null
        : [...texts].slice(0, MAX_LISTED_ISSUES).join('; ');
}

export function validationMessage(
    error: ZodError,
    translate: TranslateErrorText,
    isDetailShown = true,
): string {
    const sentences = new Set(
        error.issues.map(({ message, path }) =>
            isDetailShown || !GENERIC_MESSAGE.test(message)
                ? issueSentence(translate(message), path)
                : sentenceOf(translate(invalidValueText(path))),
        ),
    );
    const listed = [...sentences].slice(0, MAX_LISTED_ISSUES);
    return listed.join(' ');
}

function fieldLabel(path: readonly PropertyKey[]): string | undefined {
    const field = path.findLast((part) => typeof part === 'string');
    if (field === undefined) return undefined;
    const words = field
        .replaceAll(/([a-z\d])([A-Z])/g, '$1 $2')
        .replaceAll('_', ' ')
        .toLowerCase();
    return `${words.charAt(0).toUpperCase()}${words.slice(1)}`;
}

function invalidValueText(path: readonly PropertyKey[]): string {
    const label = fieldLabel(path);
    return label === undefined
        ? errorText('trpc.inputInvalid')
        : errorText('trpc.valueInvalid', { field: label });
}

function issueSentence(message: string, path: readonly PropertyKey[]): string {
    const label = GENERIC_MESSAGE.test(message) ? fieldLabel(path) : undefined;
    return sentenceOf(label === undefined ? message : `${label}: ${message}`);
}

function sentenceOf(text: string): string {
    return /[.!?]$/.test(text) ? text : `${text}.`;
}

function unreadableValueText({
    message,
    path,
}: ZodError['issues'][number]): string | undefined {
    if (!GENERIC_MESSAGE.test(message)) return message;
    const label = fieldLabel(path);
    return label === undefined
        ? undefined
        : errorText('trpc.valueUnreadable', { field: label });
}
