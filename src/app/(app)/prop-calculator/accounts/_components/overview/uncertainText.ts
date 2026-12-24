import {
    formatCount,
    formatCurrency,
    formatSimulatedShareWithError,
} from '~/lib/format';
import { type UncertainValue } from '~/lib/prop-calculator/stats';

export function estimateCurrency(estimate: UncertainValue): string {
    return estimate.standardError === null
        ? formatCurrency(estimate.value)
        : `${formatCurrency(estimate.value)} (SE ${formatCurrency(estimate.standardError)})`;
}

export function estimatePercent(
    estimate: UncertainValue,
    trials: number,
): string {
    return formatSimulatedShareWithError(
        estimate.value,
        estimate.standardError,
        trials,
    );
}

export function formatTrials(trials: number): string {
    return `${formatCount(trials)} trials`;
}
