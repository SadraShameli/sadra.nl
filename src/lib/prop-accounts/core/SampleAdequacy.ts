import { type SampleThresholds } from '~/lib/prop-calculator/advisor';

import { type AccountsText } from './AccountsMessage';

export enum SampleKind {
    ClosedRounds = 'closed-rounds',
    EndedAccounts = 'ended-accounts',
    EvalAttempts = 'eval-attempts',
    FundedAccounts = 'funded-accounts',
    Trades = 'trades',
}

export enum SampleLevel {
    Adequate = 'adequate',
    Low = 'low',
    None = 'none',
}

const DEFAULT_MIN_RATE_SAMPLES = 5;

export function minRateSamples(
    kind: SampleKind,
    thresholds: SampleThresholds,
): number {
    return thresholdFor(kind, thresholds) ?? DEFAULT_MIN_RATE_SAMPLES;
}

export function sampleAdequacy(
    kind: SampleKind,
    n: number,
    thresholds: SampleThresholds,
): null | SampleLevel {
    const threshold = thresholdFor(kind, thresholds);
    if (threshold === null) return null;
    if (n === 0) return SampleLevel.None;
    return n < threshold ? SampleLevel.Low : SampleLevel.Adequate;
}

export function tooFewForRateText(
    { t }: AccountsText,
    n: number,
    minimum = DEFAULT_MIN_RATE_SAMPLES,
): null | string {
    return n < minimum
        ? t('sampleNote.tooFewForRate', { count: String(n) })
        : null;
}

function thresholdFor(
    kind: SampleKind,
    thresholds: SampleThresholds,
): null | number {
    switch (kind) {
        case SampleKind.ClosedRounds: {
            return thresholds.minClosedRounds;
        }
        case SampleKind.EndedAccounts: {
            return thresholds.minEndedAccounts ?? thresholds.minFundedAccounts;
        }
        case SampleKind.EvalAttempts: {
            return thresholds.minEvalAttempts;
        }
        case SampleKind.FundedAccounts: {
            return thresholds.minFundedAccounts;
        }
        case SampleKind.Trades: {
            return thresholds.minTrades;
        }
    }
}
