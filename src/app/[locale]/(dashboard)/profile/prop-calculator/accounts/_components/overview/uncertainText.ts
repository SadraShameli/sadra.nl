import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type UncertainValue } from '~/lib/prop-calculator/stats';

import { type OverviewText } from './OverviewText';

export function estimateCurrency(
    { currency }: LocaleFormat,
    estimate: UncertainValue,
    amount: (value: number) => string = currency,
): string {
    return estimate.standardError === null ||
        currency(estimate.standardError) === currency(0)
        ? amount(estimate.value)
        : `${amount(estimate.value)} ± ${currency(estimate.standardError)}`;
}

export function estimatePercent(
    { simulatedShareWithError }: LocaleFormat,
    estimate: UncertainValue,
    trials: number,
): string {
    return simulatedShareWithError(
        estimate.value,
        estimate.standardError,
        trials,
    );
}

export function formatTrials(
    { format, t }: OverviewText,
    trials: number,
): string {
    return t('shared.trials', { trials: format.count(trials) });
}
