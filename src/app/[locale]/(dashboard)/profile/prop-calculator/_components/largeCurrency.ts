import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';

const SHORT_FROM = 1_000_000_000;

export function largeCurrency(format: LocaleFormat, amount: number): string {
    return Math.abs(amount) >= SHORT_FROM
        ? format.compactCurrency(amount)
        : format.currency(amount);
}
