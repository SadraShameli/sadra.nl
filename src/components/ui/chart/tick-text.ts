import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';

import { type ValueScale } from './value-scale';

export type TickText = (value: number) => string;

const THOUSAND = 1000;
const PERCENT_FRACTION_DIGITS = 2;

export function currencyTicks(
    format: LocaleFormat,
    { fractionDigits, ticks }: ValueScale,
): TickText {
    const isInThousands =
        ticks.some((tick) => tick !== 0) &&
        ticks.every((tick) => tick % THOUSAND === 0);
    return isInThousands
        ? format.compactCurrency
        : (value) => format.currency(value, fractionDigits);
}

export function euroTicks(
    format: LocaleFormat,
    { fractionDigits }: ValueScale,
): TickText {
    return (value) => format.amount(value, 'EUR', fractionDigits);
}

export function percentTicks(
    format: LocaleFormat,
    { fractionDigits }: ValueScale,
): TickText {
    return (value) =>
        format.percent(
            value,
            Math.max(0, fractionDigits - PERCENT_FRACTION_DIGITS),
        );
}

export function rTicks(
    format: LocaleFormat,
    { fractionDigits }: ValueScale,
): TickText {
    return (value) => format.r(value, fractionDigits);
}

export function unitTicks(
    format: LocaleFormat,
    { fractionDigits }: ValueScale,
    unit: string,
): TickText {
    return (value) =>
        format.withUnit(format.number(value, fractionDigits), unit);
}
