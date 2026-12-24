import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';

export function formatSignedPercent(
    format: LocaleFormat,
    p: number,
    fractionDigits = 1,
): string {
    const sign = p > 0 ? '+' : '';
    return `${sign}${format.percent(p, fractionDigits)}`;
}
