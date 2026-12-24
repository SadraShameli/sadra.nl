import {
    type Locale as DateLocale,
    format,
    formatDistanceToNow,
    formatDuration,
    intervalToDuration,
    isSameDay,
    isSameYear,
    parseISO,
} from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';
import { nl } from 'date-fns/locale/nl';

import { Locale } from './Locale';

export type DeltaKind = 'currency' | 'days' | 'number' | 'percent' | 'r';

export interface DeltaText {
    readonly positive: boolean | null;
    readonly text: string;
}

export type FormatDate = (value: Date | string) => string;

interface LocaleConventions {
    readonly date: DateLocale;
    readonly hour: string;
    readonly notApplicable: string;
    readonly number: string;
    readonly over: string;
    readonly prose: string;
    readonly under: string;
}

const CONVENTIONS: Readonly<Record<Locale, LocaleConventions>> = {
    [Locale.Dutch]: {
        date: nl,
        hour: 'u',
        notApplicable: 'n.v.t.',
        number: 'nl-NL',
        over: 'boven',
        prose: 'nl-NL',
        under: 'onder',
    },
    [Locale.English]: {
        date: enUS,
        hour: 'h',
        notApplicable: 'n/a',
        number: 'en-US',
        over: 'over',
        prose: 'en-GB',
        under: 'under',
    },
};

const RANGE_SEPARATOR = ' – ';
const MS_PER_SECOND = 1000;
const THOUSAND = 1000;
const MILLION = 1_000_000;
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
    Month = 'MMM yyyy',
    Time = 'HH:mm',
    TimeWithSeconds = 'HH:mm:ss',
    WeekdayDate = 'EEEE d MMM yyyy',
}

export class LocaleFormat {
    private readonly conjunction: Intl.ListFormat;
    private readonly conventions: LocaleConventions;
    private readonly disjunction: Intl.ListFormat;
    private readonly numberFormats = new Map<string, Intl.NumberFormat>();
    readonly collator: Intl.Collator;
    readonly hourUnit: string;
    readonly notApplicable: string;

    readonly amount = (
        value: number,
        currency: string,
        fractionDigits = 2,
    ): string =>
        this.numberFormat({
            currency,
            maximumFractionDigits: fractionDigits,
            minimumFractionDigits: fractionDigits,
            style: 'currency',
        }).format(value + 0);

    readonly compactCurrency = (value: number): string => {
        const size = Math.abs(value);
        if (size >= MILLION) {
            return this.scaledCurrency(
                value / MILLION,
                'M',
                size % MILLION === 0 ? 0 : 2,
            );
        }
        return size >= THOUSAND
            ? this.scaledCurrency(
                  value / THOUSAND,
                  'K',
                  size % THOUSAND === 0 ? 0 : 1,
              )
            : this.currency(value);
    };

    readonly conjunctionList = (items: readonly string[]): string =>
        this.conjunction.format(items);

    readonly count = (value: number): string => this.number(value, 0);

    readonly currency = (value: number, fractionDigits = 0): string =>
        this.numberFormat({
            currency: 'USD',
            currencyDisplay: 'narrowSymbol',
            maximumFractionDigits: fractionDigits,
            minimumFractionDigits: fractionDigits,
            style: 'currency',
        }).format(value + 0);

    readonly date = this.dateIn(DatePattern.Date);

    readonly dateRange = (from: Date | string, to: Date | string): string => {
        const start = dateOf(from);
        const end = dateOf(to);
        if (isSameDay(start, end)) return this.date(end);
        const startText = isSameYear(start, end)
            ? this.dayMonth(start)
            : this.date(start);
        return `${startText}${RANGE_SEPARATOR}${this.date(end)}`;
    };

    readonly dateTime = this.dateIn(DatePattern.DateTime);

    readonly dayMonth = this.dateIn(DatePattern.DayMonth);

    readonly dayMonthTime = this.dateIn(DatePattern.DayMonthTime);

    readonly days = (value: number): string =>
        !Number.isFinite(value) || value <= 0
            ? this.notApplicable
            : `${this.plain(value, 1)} d`;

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
        const difference = current - pinned;
        if (Math.abs(difference) < NEGLIGIBLE_DELTA)
            return { positive: null, text: '·' };
        const sign = difference > 0 ? '+' : '';
        return {
            positive: difference > 0,
            text: `${sign}${this.deltaSize(difference, kind)}`,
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
        this.decimal(value, MAX_FRACTION_DIGITS);

    readonly exchangeRate = (value: number): string => this.plain(value, 4);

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
        this.decimal(
            Number(value.toFixed(fractionDigits)),
            fractionDigits,
            fractionDigits,
        );

    readonly fixedNumber = (value: number, fractionDigits = 2): string =>
        this.numberFormat({
            maximumFractionDigits: fractionDigits,
            minimumFractionDigits: fractionDigits,
        }).format(value);

    readonly longUtcDateTime = (value: Date): string =>
        new Intl.DateTimeFormat(this.conventions.prose, {
            dateStyle: 'long',
            timeStyle: 'short',
            timeZone: 'UTC',
        }).format(value);

    readonly month = this.dateIn(DatePattern.Month);

    readonly number = (value: number, maximumFractionDigits = 2): string =>
        this.numberFormat({ maximumFractionDigits }).format(value);

    readonly optionalPercent = (
        value: null | number,
        fractionDigits = 1,
    ): string =>
        value === null
            ? this.notApplicable
            : this.percent(value, fractionDigits);

    readonly percent = (value: number, fractionDigits = 1): string =>
        `${this.plain(value * 100, fractionDigits)}%`;

    readonly r = (value: number, fractionDigits = 2): string =>
        `${this.signed(value, fractionDigits)}R`;

    readonly ratio = (value: number, fractionDigits = 2): string =>
        Number.isFinite(value) ? `${this.plain(value, fractionDigits)}x` : '∞';

    readonly signed = (value: number, fractionDigits = 2): string =>
        `${value > 0 ? '+' : ''}${this.plain(value, fractionDigits)}`;

    readonly simulatedShare = (
        share: number,
        trials: null | number,
        fractionDigits = 1,
    ): string => {
        if (trials === 0) return this.notApplicable;
        if (trials !== null && (share <= 0 || share >= 1)) {
            const bound = unseenShareBound(trials);
            return share <= 0
                ? this.underPoints(bound)
                : this.overPoints(100 - bound);
        }
        const points = Number((share * 100).toFixed(fractionDigits));
        const step = 10 ** -fractionDigits;
        if (share > 0 && points <= 0) return this.underPoints(step);
        if (share < 1 && points >= 100) return this.overPoints(100 - step);
        return this.percent(share, fractionDigits);
    };

    readonly simulatedShareWithError = (
        share: number,
        standardError: null | number,
        trials: null | number,
    ): string => {
        const text = this.simulatedShare(share, trials);
        const error = simulatedShareError(share, standardError);
        return error === null ? text : `${text} (SE ${this.percent(error)})`;
    };

    readonly streak = (value: number): string => String(Math.round(value));

    readonly time = this.dateIn(DatePattern.Time);

    readonly timeWithSeconds = this.dateIn(DatePattern.TimeWithSeconds);

    readonly weekday = (dayOfWeek: number): string =>
        new Intl.DateTimeFormat(this.conventions.number, {
            timeZone: 'UTC',
            weekday: 'short',
        }).format(new Date(Date.UTC(2023, 0, 1 + dayOfWeek)));

    readonly weekdayDate = this.dateIn(DatePattern.WeekdayDate);

    readonly wholeEuros = (value: number): string =>
        this.amount(value, 'EUR', 0);

    readonly wholeOrCentsCurrency = (
        amount: number,
        { compact = false }: { compact?: boolean } = {},
    ): string => {
        if (!Number.isSafeInteger(amount)) return this.currency(amount, 2);
        return compact ? this.compactCurrency(amount) : this.currency(amount);
    };

    constructor(readonly locale: Locale) {
        this.conventions = CONVENTIONS[locale];
        this.hourUnit = this.conventions.hour;
        this.notApplicable = this.conventions.notApplicable;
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

    private dateIn(pattern: DatePattern): FormatDate {
        return (value) =>
            format(dateOf(value), pattern, { locale: this.conventions.date });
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
        return `${this.conventions.over} ${this.decimal(points, MAX_BOUND_DECIMALS)}%`;
    }

    private plain(value: number, fractionDigits: number): string {
        return this.numberFormat({
            maximumFractionDigits: fractionDigits,
            minimumFractionDigits: fractionDigits,
            useGrouping: false,
        }).format(Number(value.toFixed(fractionDigits)));
    }

    private scaledCurrency(
        value: number,
        suffix: string,
        fractionDigits: number,
    ): string {
        const parts = this.numberFormat({
            currency: 'USD',
            currencyDisplay: 'narrowSymbol',
            maximumFractionDigits: fractionDigits,
            minimumFractionDigits: fractionDigits,
            style: 'currency',
            useGrouping: false,
        }).format(Number(value.toFixed(fractionDigits)));
        return `${parts}${suffix}`;
    }

    private underPoints(points: number): string {
        return `${this.conventions.under} ${this.decimal(points, MAX_BOUND_DECIMALS)}%`;
    }

    private deltaSize(difference: number, kind: DeltaKind): string {
        switch (kind) {
            case 'currency': {
                return this.currency(difference);
            }
            case 'days': {
                return `${this.plain(difference, 1)}d`;
            }
            case 'number': {
                return this.plain(difference, 2);
            }
            case 'percent': {
                return `${this.plain(difference * 100, 1)}pp`;
            }
            case 'r': {
                return `${this.plain(difference, 2)}R`;
            }
        }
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
    return share <= 0 || share >= 1 ? null : standardError;
}

function dateOf(value: Date | string): Date {
    return typeof value === 'string' ? parseISO(value) : value;
}

function unseenShareBound(trials: number): number {
    const points = 100 * (1 - UNSEEN_CHANCE ** (1 / trials));
    const decimals = Math.max(0, 1 - Math.floor(Math.log10(points)));
    const scale = 10 ** Math.min(decimals, MAX_BOUND_DECIMALS);
    return Math.ceil(points * scale - BOUND_ROUNDING_SLACK) / scale;
}
