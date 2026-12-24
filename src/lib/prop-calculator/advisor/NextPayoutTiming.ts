import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { type UncertainValue } from '~/lib/prop-calculator/stats';

import { type NextPayoutProjection } from './NextPayoutProjection';

export enum NextPayoutTimingKind {
    AlreadyEligible = 'already-eligible',
    InDays = 'in-days',
    NeedsNewSnapshot = 'needs-new-snapshot',
    NoTrialPaid = 'no-trial-paid',
}

type NextPayoutTiming =
    | {
          readonly calendarDays: UncertainValue;
          readonly kind: NextPayoutTimingKind.InDays;
          readonly sessionDays: UncertainValue;
      }
    | { readonly kind: NextPayoutTimingKind.AlreadyEligible }
    | { readonly kind: NextPayoutTimingKind.NeedsNewSnapshot }
    | { readonly kind: NextPayoutTimingKind.NoTrialPaid };

export function nextPayoutEvidenceText(
    text: EngineText,
    projection: NextPayoutProjection,
): string {
    switch (nextPayoutTimingOf(projection).kind) {
        case NextPayoutTimingKind.AlreadyEligible: {
            return text.t('advisor.nextPayout.eligibilityCheck');
        }
        case NextPayoutTimingKind.InDays:
        case NextPayoutTimingKind.NoTrialPaid: {
            return nextPayoutPayingTrialsText(text, projection);
        }
        case NextPayoutTimingKind.NeedsNewSnapshot: {
            return text.t('advisor.nextPayout.notSimulated');
        }
    }
}

export function nextPayoutTimingOf(
    projection: NextPayoutProjection,
): NextPayoutTiming {
    if (projection.needsNewSnapshot === true) {
        return { kind: NextPayoutTimingKind.NeedsNewSnapshot };
    }
    if (projection.payingTrials === 0) {
        return { kind: NextPayoutTimingKind.NoTrialPaid };
    }
    if (projection.alreadyEligible) {
        return { kind: NextPayoutTimingKind.AlreadyEligible };
    }
    return {
        calendarDays: projection.expectedCalendarDaysToFirstPayout,
        kind: NextPayoutTimingKind.InDays,
        sessionDays: projection.expectedSessionDaysToFirstPayout,
    };
}

function nextPayoutPayingTrialsText(
    { format, t }: EngineText,
    { payingTrials, trials }: NextPayoutProjection,
): string {
    return t('advisor.nextPayout.payingTrials', {
        paying: format.count(payingTrials),
        share: format.percent(payingTrials / trials),
        trials: format.count(trials),
    });
}
