import { Locale } from './Locale';

export enum TypedNumberShape {
    List = 'list',
    Single = 'single',
}

export enum TypedNumberUnit {
    Dollar = '$',
    Percent = '%',
    ToOne = ':1',
}

export interface TypedNumberDraft {
    readonly canonical: string;
    readonly isGrouped: boolean;
    readonly typed: string;
    readonly value: number;
}

interface GroupNotation {
    readonly amount: RegExp;
    readonly sign: string;
}

interface NumberNotation {
    readonly read: (text: string) => string;
    readonly write: (canonical: string) => string;
}

const UNREADABLE_MARK = '?';
const CANONICAL_LIST_SEPARATOR = ',';
const PLAIN_NUMBER = /^(?<sign>-?)(?<whole>\d+)(?:\.(?<decimals>\d+))?$/u;
const DUTCH_LIST_SEPARATOR = /;|,(?=\s)/u;
const DUTCH_NUMBER = /^([+-]?)(?:(\$)\s*)?([+-]?)([\d.,]+(?:e[+-]?\d+)?)$/iu;
const DUTCH_GROUPED = /^[1-9]\d{0,2}(?:\.\d{3})+(?:,\d*)?$/u;
const ENGLISH_GROUPED = /^-?[1-9]\d{0,2}(?:,\d{3})+(?:\.\d*)?$/u;
const DECIMAL_COMMA = /^(-?(?:\d+|(?=,\d))),(\d{0,2})$/u;
const DUTCH_BROKEN_GROUPS = /^[+-]?[1-9]\d{0,2}(?:\.\d{3})*\.\d{4,}$/u;
const DOLLAR_SIGN = /\$\s*/u;
const LINE_BREAKS = /[\n\r]/gu;
const DUTCH_UNGROUPED = /^(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/iu;

const GROUP_NOTATIONS: Readonly<Record<Locale, GroupNotation>> = {
    [Locale.Dutch]: { amount: DUTCH_GROUPED, sign: '.' },
    [Locale.English]: { amount: ENGLISH_GROUPED, sign: ',' },
};

const DUTCH_NOTATIONS: Readonly<Record<TypedNumberShape, NumberNotation>> = {
    [TypedNumberShape.List]: { read: readDutchList, write: writeDutchList },
    [TypedNumberShape.Single]: { read: readDutch, write: writeDutch },
};

export function editTypedNumber(
    locale: Locale,
    before: TypedNumberDraft,
    typed: string,
    pasted: null | string,
    shape = TypedNumberShape.Single,
): TypedNumberDraft {
    if (shape === TypedNumberShape.List) {
        return {
            canonical: readTypedNumber(locale, typed, shape),
            isGrouped: false,
            typed,
            value: NaN,
        };
    }
    const { sign } = GROUP_NOTATIONS[locale];
    if (isGroupedNumber(locale, typed)) return readDraft(locale, typed, true);
    const plain = readDraft(locale, typed, false);
    const { inserted, isReplacement } = changeBetween(before.typed, typed);
    if (
        isReplacement ||
        !before.isGrouped ||
        !typed.includes(sign) ||
        pasted?.replaceAll(LINE_BREAKS, '') === typed
    ) {
        return plain;
    }
    if (inserted.includes(sign)) {
        return Number.isFinite(plain.value)
            ? plain
            : { ...plain, isGrouped: true };
    }
    return plain.value === amountIn(locale, typed.replaceAll(sign, ''))
        ? plain
        : refusedDraft(locale, typed);
}

export function groupTypedNumber(locale: Locale, canonical: string): string {
    const parts = PLAIN_NUMBER.exec(canonical)?.groups;
    if (parts === undefined) return writeTypedNumber(locale, canonical);
    const { decimals = '', sign = '', whole = '' } = parts;
    const grouped = new Intl.NumberFormat(locale).format(BigInt(whole));
    return `${sign}${grouped}${
        decimals === '' ? '' : writeTypedNumber(locale, `.${decimals}`)
    }`;
}

export function readTypedNumber(
    locale: Locale,
    text: string,
    shape = TypedNumberShape.Single,
): string {
    switch (locale) {
        case Locale.Dutch: {
            return text.trim() === ''
                ? text
                : DUTCH_NOTATIONS[shape].read(text);
        }
        case Locale.English: {
            return shape === TypedNumberShape.Single
                ? withoutDecimalComma(text)
                : text;
        }
    }
}

export function shownNumberDraft(
    locale: Locale,
    shown: string,
    canonical: string,
): TypedNumberDraft {
    if (isGroupedNumber(locale, shown)) {
        return readDraft(locale, shown, true);
    }
    const plain = readDraft(locale, shown, false);
    return Number.isNaN(Number(canonical)) &&
        plain.canonical !== canonical &&
        Number.isFinite(plain.value)
        ? refusedDraft(locale, shown)
        : plain;
}

export function typedNumberValue(locale: Locale, text: string): number {
    const typed = text.trim();
    if (typed === '') return NaN;
    const value = Number(canonicalDigits(locale, typed));
    return Number.isNaN(value) ? Infinity : value;
}

export function withoutEnglishGrouping(text: string): string {
    const trimmed = text.trim();
    return ENGLISH_GROUPED.test(trimmed) ? trimmed.replaceAll(',', '') : text;
}

export function writeTypedNumber(
    locale: Locale,
    canonical: string,
    shape = TypedNumberShape.Single,
): string {
    switch (locale) {
        case Locale.Dutch: {
            return isUnreadable(canonical)
                ? canonical.slice(UNREADABLE_MARK.length)
                : DUTCH_NOTATIONS[shape].write(canonical);
        }
        case Locale.English: {
            return canonical;
        }
    }
}

function amountIn(locale: Locale, text: string): number {
    return typedNumberValue(locale, text.replace(DOLLAR_SIGN, ''));
}

function canonicalDigits(locale: Locale, typed: string): string {
    switch (locale) {
        case Locale.Dutch: {
            return readDutch(typed);
        }
        case Locale.English: {
            return withoutDecimalComma(withoutEnglishGrouping(typed));
        }
    }
}

function changeBetween(before: string, after: string) {
    const shortest = Math.min(before.length, after.length);
    let start = 0;
    while (start < shortest && before[start] === after[start]) start++;
    let end = 0;
    while (
        end < shortest - start &&
        before.at(-1 - end) === after.at(-1 - end)
    ) {
        end++;
    }
    const inserted = after.slice(start, after.length - end);
    return {
        inserted,
        isReplacement: inserted !== '' && start + end === 0,
    };
}

function dutchDigits(digits: string): null | string {
    if (DUTCH_GROUPED.test(digits)) {
        return digits.replaceAll('.', '').replace(',', '.');
    }
    return DUTCH_UNGROUPED.test(digits) ? digits.replace(',', '.') : null;
}

function isGroupedNumber(locale: Locale, text: string): boolean {
    return GROUP_NOTATIONS[locale].amount.test(
        text.replace(DOLLAR_SIGN, '').trim().replace(/^[+-]/u, ''),
    );
}

function isUnreadable(canonical: string): boolean {
    return canonical.startsWith(UNREADABLE_MARK);
}

function readDraft(
    locale: Locale,
    typed: string,
    isGrouped: boolean,
): TypedNumberDraft {
    return {
        canonical: readTypedNumber(locale, typed),
        isGrouped,
        typed,
        value: typedNumberValue(locale, typed),
    };
}

function readDutch(text: string): string {
    const match = DUTCH_NUMBER.exec(text.trim());
    if (match === null) return unreadable(text);
    const [, sign = '', dollar = '', signAfterDollar = '', typed = ''] = match;
    const digits = dutchDigits(typed);
    return digits === null || (sign !== '' && signAfterDollar !== '')
        ? unreadable(text)
        : `${sign}${signAfterDollar}${dollar}${digits}`;
}

function readDutchList(text: string): string {
    const parts = text.split(DUTCH_LIST_SEPARATOR).map((part) => {
        const trimmed = part.trim();
        if (trimmed === '') return '';
        return DUTCH_BROKEN_GROUPS.test(trimmed)
            ? unreadable(trimmed)
            : readDutch(trimmed);
    });
    return parts.some(isUnreadable)
        ? unreadable(text)
        : parts.join(`${CANONICAL_LIST_SEPARATOR} `);
}

function refusedDraft(locale: Locale, typed: string): TypedNumberDraft {
    return {
        canonical: locale === Locale.Dutch ? unreadable(typed) : typed,
        isGrouped: true,
        typed,
        value: Infinity,
    };
}

function unreadable(text: string): string {
    return `${UNREADABLE_MARK}${text}`;
}

function withoutDecimalComma(text: string): string {
    const trimmed = text.trim();
    return DECIMAL_COMMA.test(trimmed)
        ? trimmed.replace(DECIMAL_COMMA, '$1.$2')
        : text;
}

function writeDutch(canonical: string): string {
    return canonical.replaceAll(CANONICAL_LIST_SEPARATOR, '').replace('.', ',');
}

function writeDutchList(canonical: string): string {
    return canonical
        .split(CANONICAL_LIST_SEPARATOR)
        .map((part) => writeDutch(part.trim()))
        .join('; ');
}
