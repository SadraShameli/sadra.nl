import {
    format,
    formatDistanceToNow,
    formatDuration,
    intervalToDuration,
    isFirstDayOfMonth,
    isLastDayOfMonth,
    isSameDay,
    isSameMonth,
    isSameYear,
    type Locale as DateLocale,
    parseISO,
} from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';
import { nl } from 'date-fns/locale/nl';

import { roundedDown } from '~/lib/roundedDown';
import { wallClockIn } from '~/lib/wallClock';

import { Locale } from './Locale';

export type DeltaKind = 'currency' | 'days' | 'number' | 'percent' | 'r';

export interface DeltaText {
    readonly positive: boolean | null;
    readonly text: string;
}

export type FormatDate = (value: Date | string) => string;

interface LocaleConventions {
    readonly at: string;
    readonly dailyLimit: string;
    readonly date: DateLocale;
    readonly day: PluralText;
    readonly hour: string;
    readonly noDailyLimit: string;
    readonly notApplicable: string;
    readonly number: string;
    readonly percentPoint: PluralText;
    readonly prose: string;
    readonly through: string;
    readonly to: string;
}

interface PluralText {
    readonly one: string;
    readonly other: string;
}

const DUTCH_DATES: DateLocale = {
    ...nl,
    localize: {
        ...nl.localize,
        month: (...input) => nl.localize.month(...input).replace(/\.$/u, ''),
    },
};

const CONVENTIONS: Readonly<Record<Locale, LocaleConventions>> = {
    [Locale.Dutch]: {
        at: 'om',
        dailyLimit: 'daglimiet',
        date: DUTCH_DATES,
        day: { one: 'dag', other: 'dagen' },
        hour: 'u',
        noDailyLimit: 'geen daglimiet',
        notApplicable: 'n.v.t.',
        number: 'nl-NL',
        percentPoint: { one: 'procentpunt', other: 'procentpunt' },
        prose: 'nl-NL',
        through: 't/m',
        to: 'tot',
    },
    [Locale.English]: {
        at: 'at',
        dailyLimit: 'daily limit',
        date: enUS,
        day: { one: 'day', other: 'days' },
        hour: 'h',
        noDailyLimit: 'no daily limit',
        notApplicable: 'n/a',
        number: 'en-US',
        percentPoint: { one: 'point', other: 'points' },
        prose: 'en-GB',
        through: 'to',
        to: 'to',
    },
};

const DOLLARS = {
    currency: 'USD',
    currencyDisplay: 'narrowSymbol',
} as const satisfies Intl.NumberFormatOptions;

const DAILY_LIMIT_CODE = /\bDLL(?: Add-On)?\b/u;
const NO_DAILY_LIMIT_CODE = /\bno DLL\b/u;
const DOLLAR_AMOUNT = /\$(?=\d)/gu;
const SHOWN_DIGITS: Readonly<Record<DeltaKind, number>> = {
    currency: 0,
    days: 1,
    number: 2,
    percent: 2,
    r: 2,
};
const MS_PER_SECOND = 1000;
const THOUSAND = 1000;
const MILLION = 1_000_000;
const BILLION = 1_000_000_000;
const PERCENT = 100;
const PERCENT_SIGN = '%';
const WHOLE_PERCENT_FROM = 10;
const MAX_SCORE = 100;
const EXACT_PERCENT_DIGITS = 2;
const NEGLIGIBLE_DELTA = 1e-6;
const MAX_FRACTION_DIGITS = 20;
const BOUND_ROUNDING_SLACK = 0.05;
const MAX_BOUND_DECIMALS = 6;
const UNSEEN_CHANCE = 0.05;

enum DatePattern {
    Date = 'd MMM yyyy',
    DateTime = 'd MMM yyyy, HH:mm',
    DayMonth = 'd MMM',
    DayMonthTime = 'd MMM, HH:mm',
    DayOfMonth = 'd',
    LongDate = 'd MMMM yyyy',
    Month = 'MMM yyyy',
    MonthTitle = 'MMMM yyyy',
    Time = 'HH:mm',
    TimeWithSeconds = 'HH:mm:ss',
    WeekdayDate = 'EEEE d MMM yyyy',
}

export class LocaleFormat {
    private readonly conjunction: Intl.ListFormat;
    private readonly conventions: LocaleConventions;
    private readonly dayOfMonth = this.dateIn(DatePattern.DayOfMonth);
    private readonly disjunction: Intl.ListFormat;
    private readonly dollarSign: string;
    private readonly longDate = this.dateIn(DatePattern.LongDate);
    private readonly numberFormats = new Map<string, Intl.NumberFormat>();
    readonly collator: Intl.Collator;
    readonly hourUnit: string;
    readonly notApplicable: string;

    readonly amount = (
        value: number,
        currency: string,
        fractionDigits = 2,
    ): string =>
        this.money(
            value,
            fractionDigits,
            currency === DOLLARS.currency ? DOLLARS : { currency },
        );

    readonly compactCurrency = (value: number): string => {
        const size = Math.abs(value);
        if (size >= BILLION) return this.scaledCurrency(value, BILLION, 'B', 2);
        if (size >= MILLION) return this.scaledCurrency(value, MILLION, 'M', 2);
        return size >= THOUSAND
            ? this.scaledCurrency(value, THOUSAND, 'K', 1)
            : this.currency(value);
    };

    readonly compactNumber = (value: number): string => {
        const size = Math.round(Math.abs(value));
        if (size >= BILLION) return this.scaledNumber(value, BILLION, 'B');
        if (size >= MILLION) return this.scaledNumber(value, MILLION, 'M');
        return size >= THOUSAND
            ? this.scaledNumber(value, THOUSAND, 'K')
            : this.count(value);
    };

    readonly conjunctionList = (items: readonly string[]): string =>
        this.conjunction.format(items);

    readonly count = (value: number): string => this.number(value, 0);

    readonly currency = (value: number, fractionDigits = 0): string =>
        this.money(value, fractionDigits, DOLLARS);

    readonly date = this.dateIn(DatePattern.Date);

    readonly dateRange = (from: Date | string, to: Date | string): string => {
        const start = dateOf(from);
        const end = dateOf(to);
        if (isSameDay(start, end)) return this.date(end);
        if (isWholeMonth(start, end)) return this.month(start);
        const isOneYear = isSameYear(start, end);
        const startText =
            isOneYear && isSameMonth(start, end)
                ? this.dayOfMonth(start)
                : isOneYear
                  ? this.dayMonth(start)
                  : this.date(start);
        return `${startText} ${this.conventions.through} ${this.date(end)}`;
    };

    readonly dateTime = this.dateIn(DatePattern.DateTime);

    readonly dayMonth = this.dateIn(DatePattern.DayMonth);

    readonly dayMonthTime = this.dateIn(DatePattern.DayMonthTime);

    readonly days = (value: number): string =>
        !Number.isFinite(value) || value <= 0
            ? this.notApplicable
            : this.counted(value, 1, this.conventions.day);

    readonly decimal = (
        value: number,
        maximumFractionDigits = 2,
        minimumFractionDigits = 0,
    ): string =>
        this.numberFormat({
            maximumFractionDigits,
            minimumFractionDigits,
            useGrouping: false,
        }).format(value + 0);

    readonly delta = (
        current: number,
        pinned: number,
        kind: DeltaKind,
    ): DeltaText => {
        const difference =
            rounded(current, SHOWN_DIGITS[kind]) -
            rounded(pinned, SHOWN_DIGITS[kind]);
        if (Math.abs(difference) < NEGLIGIBLE_DELTA)
            return { positive: null, text: '·' };
        return {
            positive: difference > 0,
            text: this.deltaText(difference, kind),
        };
    };

    readonly disjunctionList = (items: readonly string[]): string =>
        this.disjunction.format(items);

    readonly distanceToNow = (value: Date | string): string =>
        formatDistanceToNow(dateOf(value), {
            addSuffix: true,
            locale: this.conventions.date,
        });

    readonly euros = (value: number): string => this.amount(value, 'EUR');

    readonly exact = (value: number): string =>
        this.numberFormat({
            maximumFractionDigits: MAX_FRACTION_DIGITS,
        }).format(value + 0);

    readonly exactPercent = (value: number): string =>
        this.percent(value, EXACT_PERCENT_DIGITS);

    readonly exchangeRate = (value: number): string => this.fixed(value, 4);

    readonly duration = (seconds: number): string =>
        formatDuration(
            intervalToDuration({ end: seconds * MS_PER_SECOND, start: 0 }),
            { locale: this.conventions.date },
        );

    readonly finiteCurrency = (value: number, fractionDigits = 0): string =>
        Number.isFinite(value)
            ? this.currency(value, fractionDigits)
            : this.notApplicable;

    readonly fixed = (value: number, fractionDigits: number): string =>
        this.numberFormat({
            maximumFractionDigits: fractionDigits,
            minimumFractionDigits: fractionDigits,
        }).format(rounded(value, fractionDigits));

    readonly longUtcDateTime = (value: Date): string => {
        const { date, time } = wallClockIn('UTC', value);
        return `${this.longDate(date)} ${this.conventions.at} ${time}`;
    };

    readonly month = this.dateIn(DatePattern.Month);

    readonly monthTitle = this.titleIn(DatePattern.MonthTitle);

    readonly multiple = (value: number, fractionDigits = 2): string =>
        Number.isFinite(value) ? `${this.number(value, fractionDigits)}×` : '∞';

    readonly number = (value: number, maximumFractionDigits = 2): string =>
        this.numberFormat({ maximumFractionDigits }).format(
            rounded(value, maximumFractionDigits),
        );

    readonly optionalPercent = (
        value: null | number,
        fractionDigits?: number,
    ): string =>
        value === null
            ? this.notApplicable
            : this.percent(value, fractionDigits);

    readonly percent = (
        value: number,
        fractionDigits = percentDigits(value),
    ): string => `${this.number(value * PERCENT, fractionDigits)}%`;

    readonly percentPoints = (value: number): string => {
        const points = rounded(value * PERCENT, 1);
        return `${plusOf(points)}${this.counted(points, 1, this.conventions.percentPoint)}`;
    };

    readonly planName = (label: string): string =>
        label
            .replaceAll(DOLLAR_AMOUNT, () => this.dollarSign)
            .replace(NO_DAILY_LIMIT_CODE, () => this.conventions.noDailyLimit)
            .replace(DAILY_LIMIT_CODE, () => this.conventions.dailyLimit);

    readonly r = (value: number, fractionDigits = 2): string =>
        `${this.signed(value, fractionDigits)}R`;

    readonly range = (from: string, to: string): string =>
        `${from} ${this.conventions.to} ${to}`;

    readonly ratio = (value: number, fractionDigits = 2): string =>
        Number.isFinite(value)
            ? `${this.number(value, fractionDigits)}:1`
            : '∞';

    readonly score = (
        value: number,
        maximum = MAX_SCORE,
        fractionDigits = 0,
    ): string =>
        `${this.number(roundedDown(value, fractionDigits), fractionDigits)}/${this.number(maximum, 0)}`;

    readonly signed = (value: number, fractionDigits = 2): string =>
        `${plusOf(rounded(value, fractionDigits))}${this.number(value, fractionDigits)}`;

    readonly signedAmount = (value: number, currency: string): string =>
        `${plusOf(value)}${this.amount(value, currency)}`;

    readonly signedCurrency = (value: number, fractionDigits = 0): string =>
        `${plusOf(rounded(value, fractionDigits))}${this.currency(value, fractionDigits)}`;

    readonly signedPercent = (value: number, fractionDigits = 1): string =>
        `${plusOf(rounded(value * PERCENT, fractionDigits))}${this.percent(value, fractionDigits)}`;

    readonly simulatedShare = (
        share: number,
        trials: null | number,
    ): string => {
        if (trials === 0) return this.notApplicable;
        const bound = trials === null ? 1 : Math.ceil(unseenShareBound(trials));
        if (trials !== null && share <= 0) return this.underPoints(bound);
        if (trials !== null && share >= 1) {
            return this.overPoints(PERCENT - bound);
        }
        if (share > 0 && share * PERCENT < 1) return this.underPoints(1);
        if (share < 1 && share * PERCENT > PERCENT - 1) {
            return this.overPoints(PERCENT - 1);
        }
        return this.percent(share, 0);
    };

    readonly simulatedShareWithError = (
        share: number,
        standardError: null | number,
        trials: null | number,
    ): string => {
        const text = this.simulatedShare(share, trials);
        const error = simulatedShareError(share, standardError);
        const errorText = error === null ? null : this.percent(error);
        return errorText === null || errorText === this.percent(0)
            ? text
            : `${text} ± ${errorText}`;
    };

    readonly streak = (value: number): string => this.count(value);

    readonly time = this.dateIn(DatePattern.Time);

    readonly timeWithSeconds = this.dateIn(DatePattern.TimeWithSeconds);

    readonly weekday = (dayOfWeek: number): string => {
        const day = new Date(Date.UTC(2023, 0, 1 + dayOfWeek));
        const name = new Intl.DateTimeFormat(this.conventions.number, {
            timeZone: 'UTC',
            weekday: 'short',
        }).format(day);
        return this.titled(name);
    };

    readonly weekdayDate = this.dateIn(DatePattern.WeekdayDate);

    readonly weekdayDateTitle = this.titleIn(DatePattern.WeekdayDate);

    readonly wholeEuros = (value: number): string =>
        this.amount(value, 'EUR', 0);

    readonly wholeOrCentsCurrency = (
        amount: number,
        { compact = false }: { compact?: boolean } = {},
    ): string =>
        compact && Number.isSafeInteger(amount)
            ? this.compactCurrency(amount)
            : this.currency(amount, 2);

    readonly withUnit = (text: string, unit: string): string =>
        unit === PERCENT_SIGN ? `${text}${unit}` : `${text} ${unit}`;

    constructor(readonly locale: Locale) {
        this.conventions = CONVENTIONS[locale];
        this.hourUnit = this.conventions.hour;
        this.notApplicable = this.conventions.notApplicable;
        this.dollarSign = this.currency(0).replace('0', '');
        this.collator = new Intl.Collator(locale, {
            numeric: true,
            sensitivity: 'base',
        });
        this.conjunction = new Intl.ListFormat(this.conventions.prose, {
            style: 'long',
            type: 'conjunction',
        });
        this.disjunction = new Intl.ListFormat(this.conventions.prose, {
            style: 'long',
            type: 'disjunction',
        });
    }

    private counted(
        value: number,
        fractionDigits: number,
        unit: PluralText,
    ): string {
        const amount = rounded(value, fractionDigits);
        const word = Math.abs(amount) === 1 ? unit.one : unit.other;
        return `${this.number(amount, fractionDigits)} ${word}`;
    }

    private dateIn(pattern: DatePattern): FormatDate {
        return (value) =>
            format(dateOf(value), pattern, { locale: this.conventions.date });
    }

    private deltaText(difference: number, kind: DeltaKind): string {
        switch (kind) {
            case 'currency': {
                return this.signedCurrency(difference);
            }
            case 'days': {
                return `${plusOf(difference)}${this.counted(difference, 1, this.conventions.day)}`;
            }
            case 'number': {
                return this.signed(difference);
            }
            case 'percent': {
                return this.percentPoints(difference);
            }
            case 'r': {
                return this.r(difference);
            }
        }
    }

    private money(
        value: number,
        fractionDigits: number,
        options: Intl.NumberFormatOptions,
    ): string {
        const amount = rounded(value, fractionDigits);
        const shownDigits = Number.isSafeInteger(amount) ? 0 : fractionDigits;
        const text = this.numberFormat({
            ...options,
            maximumFractionDigits: shownDigits,
            minimumFractionDigits: shownDigits,
            style: 'currency',
        }).format(Math.abs(amount));
        return amount < 0 ? `-${text}` : text;
    }

    private numberFormat(options: Intl.NumberFormatOptions): Intl.NumberFormat {
        const key = JSON.stringify(options);
        const cached = this.numberFormats.get(key);
        if (cached !== undefined) return cached;
        const created = new Intl.NumberFormat(this.conventions.number, options);
        this.numberFormats.set(key, created);
        return created;
    }

    private overPoints(points: number): string {
        return `>${this.count(points)}%`;
    }

    private scaledCurrency(
        value: number,
        scale: number,
        suffix: string,
        fractionDigits: number,
    ): string {
        return `${this.money(value / scale, fractionDigits, DOLLARS)}${suffix}`;
    }

    private scaledNumber(value: number, scale: number, suffix: string): string {
        const scaled = value / scale;
        return `${this.number(scaled, Math.abs(scaled) < 10 ? 1 : 0)}${suffix}`;
    }

    private titled(text: string): string {
        return `${text.charAt(0).toLocaleUpperCase(this.locale)}${text.slice(1)}`;
    }

    private titleIn(pattern: DatePattern): FormatDate {
        const write = this.dateIn(pattern);
        return (value) => this.titled(write(value));
    }

    private underPoints(points: number): string {
        return `<${this.count(points)}%`;
    }
}

const FORMATS: Readonly<Record<Locale, LocaleFormat>> = {
    [Locale.Dutch]: new LocaleFormat(Locale.Dutch),
    [Locale.English]: new LocaleFormat(Locale.English),
};

export function localeFormat(locale: Locale): LocaleFormat {
    return FORMATS[locale];
}

export function simulatedShareError(
    share: number,
    standardError: null | number,
): null | number {
    const points = share * PERCENT;
    return points < 1 || points > PERCENT - 1 ? null : standardError;
}

export function unseenShareBound(trials: number): number {
    const points = PERCENT * (1 - UNSEEN_CHANCE ** (1 / trials));
    const decimals = Math.max(0, 1 - Math.floor(Math.log10(points)));
    const scale = 10 ** Math.min(decimals, MAX_BOUND_DECIMALS);
    return Math.ceil(points * scale - BOUND_ROUNDING_SLACK) / scale;
}

function dateOf(value: Date | string): Date {
    return typeof value === 'string' ? parseISO(value) : value;
}

function isWholeMonth(start: Date, end: Date): boolean {
    return (
        isSameMonth(start, end) &&
        isFirstDayOfMonth(start) &&
        isLastDayOfMonth(end)
    );
}

function percentDigits(share: number): number {
    return Math.abs(rounded(share * PERCENT, 1)) < WHOLE_PERCENT_FROM ? 1 : 0;
}

function plusOf(value: number): string {
    return value > 0 ? '+' : '';
}

function rounded(value: number, fractionDigits: number): number {
    return Number(value.toFixed(fractionDigits)) + 0;
}
