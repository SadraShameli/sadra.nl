import { format, isSameDay, isSameYear, parseISO } from 'date-fns';

export type DeltaKind = 'currency' | 'days' | 'number' | 'percent' | 'r';

export const NOT_APPLICABLE = 'n/a';

const CONJUNCTION_LIST = new Intl.ListFormat('en-GB', {
    style: 'long',
    type: 'conjunction',
});

const FIXED_NUMBER_FORMATS = new Map<number, Intl.NumberFormat>();

const COUNT_FORMAT = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
});

const BOUND_ROUNDING_SLACK = 0.05;
const MAX_BOUND_DECIMALS = 6;
const UNSEEN_CHANCE = 0.05;

const NUMBER_FORMATS = new Map<number, Intl.NumberFormat>();

export function formatCompactCurrency(n: number): string {
    const abs = Math.abs(n);
    const sign = n < 0 ? '-' : '';
    if (abs >= 1_000_000) {
        return `${sign}$${(abs / 1_000_000).toFixed(abs % 1_000_000 === 0 ? 0 : 2)}M`;
    }
    return abs >= 1000
        ? `${sign}$${(abs / 1000).toFixed(abs % 1000 === 0 ? 0 : 1)}K`
        : formatCurrency(n);
}

export function formatConjunctionList(items: readonly string[]): string {
    return CONJUNCTION_LIST.format(items);
}

export function formatCount(n: number): string {
    return COUNT_FORMAT.format(n);
}

export function formatCountOf(count: number, noun: string): string {
    return `${formatCount(count)} ${noun}${count === 1 ? '' : 's'}`;
}

export function formatCurrency(n: number, fractionDigits = 0): string {
    const sign = n < 0 ? '-' : '';
    return `${sign}$${fixedNumberFormat(fractionDigits).format(Math.abs(n))}`;
}

export function formatDays(d: number): string {
    return !Number.isFinite(d) || d <= 0 ? NOT_APPLICABLE : `${d.toFixed(1)} d`;
}

export function formatDelta(
    current: number,
    pinned: number,
    kind: DeltaKind,
): { positive: boolean | null; text: string } {
    const diff = current - pinned;
    if (Math.abs(diff) < 1e-6) return { positive: null, text: '·' };
    const sign = diff > 0 ? '+' : '';
    let text: string;
    switch (kind) {
        case 'currency': {
            text = `${sign}${formatCurrency(diff)}`;
            break;
        }
        case 'days': {
            text = `${sign}${diff.toFixed(1)}d`;
            break;
        }
        case 'number': {
            text = `${sign}${diff.toFixed(2)}`;
            break;
        }
        case 'percent': {
            text = `${sign}${(diff * 100).toFixed(1)}pp`;
            break;
        }
        case 'r': {
            text = `${sign}${diff.toFixed(2)}R`;
            break;
        }
    }
    return { positive: diff > 0, text };
}

export function formatFiniteCurrency(n: number, fractionDigits = 0): string {
    return Number.isFinite(n)
        ? formatCurrency(n, fractionDigits)
        : NOT_APPLICABLE;
}

export function formatFixedNumber(n: number, fractionDigits = 2): string {
    return fixedNumberFormat(fractionDigits).format(n);
}

export function formatNumber(n: number, maximumFractionDigits = 2): string {
    const cached = NUMBER_FORMATS.get(maximumFractionDigits);
    if (cached !== undefined) return cached.format(n);
    const created = new Intl.NumberFormat('en-US', { maximumFractionDigits });
    NUMBER_FORMATS.set(maximumFractionDigits, created);
    return created.format(n);
}

export function formatOptionalPercent(
    p: null | number,
    fractionDigits = 1,
): string {
    return p === null ? NOT_APPLICABLE : formatPercent(p, fractionDigits);
}

export function formatPercent(p: number, fractionDigits = 1): string {
    return `${(p * 100).toFixed(fractionDigits)}%`;
}

export function formatR(r: number, digits = 2): string {
    const sign = r > 0 ? '+' : '';
    return `${sign}${r.toFixed(digits)}R`;
}

export function formatRatio(ratio: number, digits = 2): string {
    return Number.isFinite(ratio) ? `${ratio.toFixed(digits)}x` : '∞';
}

export function formatSimulatedShare(
    share: number,
    trials: null | number,
    fractionDigits = 1,
): string {
    if (trials === 0) return NOT_APPLICABLE;
    if (trials !== null && (share <= 0 || share >= 1)) {
        const bound = unseenShareBound(trials);
        return share <= 0
            ? `under ${percentPointsText(bound)}%`
            : `over ${percentPointsText(100 - bound)}%`;
    }
    const points = Number((share * 100).toFixed(fractionDigits));
    const step = 10 ** -fractionDigits;
    if (share > 0 && points <= 0) return `under ${percentPointsText(step)}%`;
    if (share < 1 && points >= 100) {
        return `over ${percentPointsText(100 - step)}%`;
    }
    return formatPercent(share, fractionDigits);
}

export function formatSimulatedShareWithError(
    share: number,
    standardError: null | number,
    trials: null | number,
): string {
    const text = formatSimulatedShare(share, trials);
    const error = simulatedShareError(share, standardError);
    return error === null ? text : `${text} (SE ${formatPercent(error)})`;
}

export function formatStreak(streak: number): string {
    return String(Math.round(streak));
}

export function formatWholeOrCentsCurrency(
    amount: number,
    { compact = false }: { compact?: boolean } = {},
): string {
    if (!Number.isSafeInteger(amount)) return formatCurrency(amount, 2);
    return compact ? formatCompactCurrency(amount) : formatCurrency(amount);
}

export function simulatedShareError(
    share: number,
    standardError: null | number,
): null | number {
    return share <= 0 || share >= 1 ? null : standardError;
}

function fixedNumberFormat(fractionDigits: number): Intl.NumberFormat {
    const cached = FIXED_NUMBER_FORMATS.get(fractionDigits);
    if (cached !== undefined) return cached;
    const created = new Intl.NumberFormat('en-US', {
        maximumFractionDigits: fractionDigits,
        minimumFractionDigits: fractionDigits,
    });
    FIXED_NUMBER_FORMATS.set(fractionDigits, created);
    return created;
}

const DISPLAY_DATE_PATTERN = 'd MMM yyyy';
const DISPLAY_DAY_MONTH_PATTERN = 'd MMM';
const DISPLAY_DATE_TIME_PATTERN = 'd MMM yyyy, HH:mm';
const DISPLAY_DAY_MONTH_TIME_PATTERN = 'd MMM, HH:mm';
const DISPLAY_MONTH_PATTERN = 'MMM yyyy';
const DISPLAY_TIME_PATTERN = 'HH:mm';
const DISPLAY_WEEKDAY_DATE_PATTERN = 'EEEE d MMM yyyy';
const DISPLAY_TIME_WITH_SECONDS_PATTERN = 'HH:mm:ss';
const DISPLAY_RANGE_SEPARATOR = ' – ';

export function formatDisplayDate(value: Date | string): string {
    return format(displayDateOf(value), DISPLAY_DATE_PATTERN);
}

export function formatDisplayDateRange(
    from: Date | string,
    to: Date | string,
): string {
    const start = displayDateOf(from);
    const end = displayDateOf(to);
    if (isSameDay(start, end)) return formatDisplayDate(end);
    const startText = format(
        start,
        isSameYear(start, end)
            ? DISPLAY_DAY_MONTH_PATTERN
            : DISPLAY_DATE_PATTERN,
    );
    return `${startText}${DISPLAY_RANGE_SEPARATOR}${formatDisplayDate(end)}`;
}

export function formatDisplayDateTime(value: Date | string): string {
    return format(displayDateOf(value), DISPLAY_DATE_TIME_PATTERN);
}

export function formatDisplayDayMonth(value: Date | string): string {
    return format(displayDateOf(value), DISPLAY_DAY_MONTH_PATTERN);
}

export function formatDisplayDayMonthTime(value: Date | string): string {
    return format(displayDateOf(value), DISPLAY_DAY_MONTH_TIME_PATTERN);
}

export function formatDisplayMonth(value: Date | string): string {
    return format(displayDateOf(value), DISPLAY_MONTH_PATTERN);
}

export function formatDisplayTime(value: Date | string): string {
    return format(displayDateOf(value), DISPLAY_TIME_PATTERN);
}

export function formatDisplayTimeWithSeconds(value: Date | string): string {
    return format(displayDateOf(value), DISPLAY_TIME_WITH_SECONDS_PATTERN);
}

export function formatDisplayWeekdayDate(value: Date | string): string {
    return format(displayDateOf(value), DISPLAY_WEEKDAY_DATE_PATTERN);
}

function displayDateOf(value: Date | string): Date {
    return typeof value === 'string' ? parseISO(value) : value;
}

function percentPointsText(points: number): string {
    return String(Number(points.toFixed(MAX_BOUND_DECIMALS)));
}

function unseenShareBound(trials: number): number {
    const points = 100 * (1 - UNSEEN_CHANCE ** (1 / trials));
    const decimals = Math.max(0, 1 - Math.floor(Math.log10(points)));
    const scale = 10 ** Math.min(decimals, MAX_BOUND_DECIMALS);
    return Math.ceil(points * scale - BOUND_ROUNDING_SLACK) / scale;
}
