import { isValid, parseISO } from 'date-fns';

import { Locale } from './Locale';

interface DateParts {
    readonly day: string;
    readonly month: number;
    readonly year: string;
}

const ISO_TEXT = /^(?<year>\d{4})-(?<month>\d{1,2})-(?<day>\d{1,2})$/u;
const DAY_FIRST_TEXT =
    /^(?<day>\d{1,2})[-/.](?<month>\d{1,2})[-/.](?<year>\d{4})$/u;
const DAY_AND_NAME_TEXT =
    /^(?<day>\d{1,2})[ -](?<name>\p{L}{3,})\.?,?[ -](?<year>\d{4})$/u;
const NAME_AND_DAY_TEXT =
    /^(?<name>\p{L}{3,})\.? (?<day>\d{1,2}),? (?<year>\d{4})$/u;
const TEXT_SHAPES: readonly RegExp[] = [
    ISO_TEXT,
    DAY_FIRST_TEXT,
    DAY_AND_NAME_TEXT,
    NAME_AND_DAY_TEXT,
];
const PART_DIGITS = 2;
const REFERENCE_YEAR = 2026;

const MONTH_NAMES: readonly (readonly string[])[] = Array.from(
    { length: 12 },
    (_, month) =>
        Object.values(Locale).flatMap((locale) =>
            (['long', 'short'] as const).map((style) =>
                new Intl.DateTimeFormat(locale, {
                    month: style,
                    timeZone: 'UTC',
                })
                    .format(new Date(Date.UTC(REFERENCE_YEAR, month, 1)))
                    .toLowerCase()
                    .replace('.', ''),
            ),
        ),
);

export function readTypedDate(text: string): null | string {
    const parts = partsOf(text.trim().toLowerCase().replaceAll(/\s+/gu, ' '));
    if (parts === null) return null;
    const isoDate = [
        parts.year,
        String(parts.month).padStart(PART_DIGITS, '0'),
        parts.day.padStart(PART_DIGITS, '0'),
    ].join('-');
    return isValid(parseISO(isoDate)) ? isoDate : null;
}

function monthNamed(name: string): number {
    return (
        MONTH_NAMES.findIndex((names) =>
            names.some((known) => known.startsWith(name)),
        ) + 1
    );
}

function partsOf(text: string): DateParts | null {
    const groups = TEXT_SHAPES.map((shape) => shape.exec(text)?.groups).find(
        (found) => found !== undefined,
    );
    if (groups?.day === undefined || groups.year === undefined) return null;
    const { day, month, name, year } = groups;
    return {
        day,
        month: name === undefined ? Number(month) : monthNamed(name),
        year,
    };
}
