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

interface NumberNotation {
    readonly read: (text: string) => string;
    readonly write: (canonical: string) => string;
}

const UNREADABLE_MARK = '?';
const CANONICAL_LIST_SEPARATOR = ',';
const PLAIN_NUMBER = /^-?\d+(?:\.(?=\d))?(?<decimals>\d*)$/u;
const DUTCH_LIST_SEPARATOR = /;|,(?=\s)/u;
const DUTCH_NUMBER = /^([+-]?)(?:(\$)\s*)?([+-]?)([\d.,]+(?:e[+-]?\d+)?)$/iu;
const DUTCH_GROUPED = /^[1-9]\d{0,2}(?:\.\d{3})+(?:,\d*)?$/u;
const ENGLISH_GROUPED = /^-?[1-9]\d{0,2}(?:,\d{3})+(?:\.\d*)?$/u;
const DECIMAL_COMMA = /^(-?\d*),(\d{1,2})$/u;
const DUTCH_UNGROUPED = /^(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/iu;

const DUTCH_NOTATIONS: Readonly<Record<TypedNumberShape, NumberNotation>> = {
    [TypedNumberShape.List]: { read: readDutchList, write: writeDutchList },
    [TypedNumberShape.Single]: { read: readDutch, write: writeDutch },
};

export function groupTypedNumber(locale: Locale, canonical: string): string {
    const decimals = PLAIN_NUMBER.exec(canonical)?.groups?.decimals;
    if (decimals === undefined) return writeTypedNumber(locale, canonical);
    return new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals.length,
    }).format(Number(canonical));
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
            return text;
        }
    }
}

export function typedNumberValue(locale: Locale, text: string): number {
    const typed = text.trim();
    if (typed === '') return NaN;
    const value = Number(canonicalDigits(locale, typed));
    return Number.isNaN(value) ? Infinity : value;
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

function canonicalDigits(locale: Locale, typed: string): string {
    switch (locale) {
        case Locale.Dutch: {
            return readDutch(typed);
        }
        case Locale.English: {
            return ENGLISH_GROUPED.test(typed)
                ? typed.replaceAll(',', '')
                : typed.replace(DECIMAL_COMMA, '$1.$2');
        }
    }
}

function dutchDigits(digits: string): null | string {
    if (DUTCH_GROUPED.test(digits)) {
        return digits.replaceAll('.', '').replace(',', '.');
    }
    return DUTCH_UNGROUPED.test(digits) ? digits.replace(',', '.') : null;
}

function isUnreadable(canonical: string): boolean {
    return canonical.startsWith(UNREADABLE_MARK);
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
        return trimmed === '' ? '' : readDutch(trimmed);
    });
    return parts.some(isUnreadable)
        ? unreadable(text)
        : parts.join(`${CANONICAL_LIST_SEPARATOR} `);
}

function unreadable(text: string): string {
    return `${UNREADABLE_MARK}${text}`;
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
