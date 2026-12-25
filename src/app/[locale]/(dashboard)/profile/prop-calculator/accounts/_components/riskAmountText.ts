import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';

const CENTS = 2;

export function riskAmountText(format: LocaleFormat, amount: number): string {
    return amount > 0 && amount < 1
        ? format.currency(amount, CENTS)
        : format.currency(Math.floor(amount));
}
