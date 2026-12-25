import { type z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';

type PlainIssue = PlainSubject<z.core.$ZodIssue>;
type PlainSubject<Issue> = Issue extends z.core.$ZodIssue
    ? Omit<Issue, 'message' | 'path'>
    : never;

const LIST_ORIGINS: ReadonlySet<string> = new Set(['array', 'map', 'set']);
const LARGEST_SHOWN_LIMIT = 1_000_000_000;
const TWO_DECIMALS = 0.01;
const WHOLE_NUMBER_TYPES: ReadonlySet<string> = new Set([
    'int',
    'int32',
    'safeint',
    'uint32',
]);

export function plainIssueText(issue: PlainIssue): string {
    switch (issue.code) {
        case 'custom':
        case 'invalid_element':
        case 'invalid_key':
        case 'invalid_union':
        case 'unrecognized_keys': {
            return errorText('validation.checkValue');
        }
        case 'invalid_format': {
            return formatText(issue.format);
        }
        case 'invalid_type': {
            return typeText(issue.expected);
        }
        case 'invalid_value': {
            return errorText('validation.pickOne');
        }
        case 'not_multiple_of': {
            return multipleText(issue.divisor);
        }
        case 'too_big': {
            return tooBigText(issue);
        }
        case 'too_small': {
            return tooSmallText(issue);
        }
    }
}

function formatText(format: string): string {
    switch (format) {
        case 'date':
        case 'datetime': {
            return errorText('validation.enterDate');
        }
        case 'email': {
            return errorText('validation.enterEmail');
        }
        case 'time': {
            return errorText('validation.enterTime');
        }
        case 'url': {
            return errorText('validation.enterLink');
        }
        default: {
            return errorText('validation.checkValue');
        }
    }
}

function multipleText(step: number): string {
    if (step === 1) return errorText('validation.enterWholeNumber');
    return step === TWO_DECIMALS
        ? errorText('validation.twoDecimals')
        : errorText('validation.multipleOf', { step });
}

function tooBigText({
    inclusive,
    maximum,
    origin,
}: Extract<PlainIssue, { code: 'too_big' }>): string {
    const max = Number(maximum);
    if (LIST_ORIGINS.has(origin)) {
        return errorText('validation.atMostItems', { max });
    }
    if (origin === 'date') return errorText('validation.enterDate');
    if (origin === 'file') return errorText('validation.fileTooLarge');
    if (origin === 'string') {
        return errorText('validation.atMostCharacters', { max });
    }
    if (max >= LARGEST_SHOWN_LIMIT) {
        return errorText('validation.numberTooLarge');
    }
    return inclusive === false
        ? errorText('validation.below', { bound: max })
        : errorText('validation.atMost', { max });
}

function tooSmallText({
    inclusive,
    minimum,
    origin,
}: Extract<PlainIssue, { code: 'too_small' }>): string {
    const min = Number(minimum);
    if (LIST_ORIGINS.has(origin)) {
        return errorText('validation.atLeastItems', { min });
    }
    if (origin === 'date') return errorText('validation.enterDate');
    if (origin === 'file' || origin === 'string') {
        return min <= 1
            ? errorText('validation.fillIn')
            : errorText('validation.atLeastCharacters', { min });
    }
    if (min <= -LARGEST_SHOWN_LIMIT) return errorText('validation.checkValue');
    if (inclusive !== false) return errorText('validation.atLeast', { min });
    return min === 0
        ? errorText('validation.enterPositiveNumber')
        : errorText('validation.above', { bound: min });
}

function typeText(expected: string): string {
    if (WHOLE_NUMBER_TYPES.has(expected)) {
        return errorText('validation.enterWholeNumber');
    }
    switch (expected) {
        case 'date': {
            return errorText('validation.enterDate');
        }
        case 'number': {
            return errorText('validation.enterNumber');
        }
        case 'string': {
            return errorText('validation.fillIn');
        }
        default: {
            return errorText('validation.checkValue');
        }
    }
}
