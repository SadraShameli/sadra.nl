import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type UncertainValue } from '~/lib/prop-calculator/stats';

import { type OverviewText } from './OverviewText';

export function estimateCurrency(
    { currency }: LocaleFormat,
    estimate: UncertainValue,
): string {
    return estimate.standardError === null
        ? currency(estimate.value)
        : `${currency(estimate.value)} (SE ${currency(estimate.standardError)})`;
}

export function estimatePercent(
    { percent }: LocaleFormat,
    estimate: UncertainValue,
): string {
    return estimate.standardError === null
        ? percent(estimate.value)
        : `${percent(estimate.value)} (SE ${percent(estimate.standardError)})`;
}

export function formatTrials(
    { format, t }: OverviewText,
    trials: number,
): string {
    return t('shared.trials', { trials: format.count(trials) });
}
