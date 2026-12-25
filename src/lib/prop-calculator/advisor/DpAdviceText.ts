import {
    CENTS_PER_DOLLAR,
    type FundedDpModelGap,
    FundedDpModelGapKind,
} from '~/lib/prop-calculator/core';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import {
    DpAdviceGap,
    type DpAdviceGapEntry,
    type DpGateFailureCode,
    type StoredCalendarWeekGap,
} from './DpAdviceRow';
import {
    type DpGateResult,
    DpGateResultKind,
    type DpIneligibility,
    readCalendarWeekSessions,
    readDpGateResult,
    readDpIneligibility,
    writtenCalendarWeek,
} from './DpAdviceStoredText';

export type DpAdviceOwnGapEntry = Exclude<
    DpAdviceGapEntry,
    FundedDpModelGap | StoredCalendarWeekGap
>;

const FUNDED_MODEL_GAP_KINDS: ReadonlySet<DpAdviceGapEntry['kind']> = new Set(
    Object.values(FundedDpModelGapKind),
);

export function dpAdviceGapText(
    text: EngineText,
    gap: DpAdviceGapEntry,
): string {
    return isFundedDpModelGap(gap)
        ? text.t('advisor.dpAdvice.planGap', {
              gap: fundedDpModelGapClause(text, gap),
          })
        : dpOwnGapText(text, gap);
}

export function dpGateFailureText(
    text: EngineText,
    code: DpGateFailureCode,
    result: DpGateResult | null | string,
): string {
    const failure = text.t(`advisor.dpAdvice.gateFailure.${code}`);
    return result === null
        ? failure
        : text.t('advisor.dpAdvice.gateFailureWithResult', {
              failure,
              result:
                  typeof result === 'string'
                      ? storedGateResultText(text, result)
                      : dpGateResultText(text, result),
          });
}

export function dpGateResultText(
    { format, t }: EngineText,
    result: DpGateResult,
): string {
    switch (result.kind) {
        case DpGateResultKind.BelowFlat: {
            return t('advisor.dpAdvice.gateResult.belowFlat', {
                metric: t(`advisor.dpAdvice.gateMetric.${result.metric}`),
                ratio: format.number(result.ratio, 2),
            });
        }
        case DpGateResultKind.BelowFlatAmounts: {
            return t('advisor.dpAdvice.gateResult.belowFlatAmounts', {
                dp: format.currency(result.dp),
                flat: format.currency(result.flat),
                metric: t(`advisor.dpAdvice.gateMetric.${result.metric}`),
            });
        }
        case DpGateResultKind.Cushion: {
            return t('advisor.dpAdvice.gateResult.cushion', {
                dp: format.currency(result.dp),
                flat: format.currency(result.flat),
            });
        }
        case DpGateResultKind.ExitCode: {
            return t('advisor.dpAdvice.gateResult.exitCode', {
                code: format.exact(result.code),
            });
        }
        case DpGateResultKind.Iterations: {
            return t('advisor.dpAdvice.gateResult.iterations', {
                count: format.exact(result.count),
                minimum: format.exact(result.minimum),
            });
        }
        case DpGateResultKind.SolveCapReached: {
            return t('advisor.dpAdvice.gateResult.solveCapReached');
        }
        case DpGateResultKind.UnconvergedLevels: {
            return t('advisor.dpAdvice.gateResult.unconvergedLevels', {
                count: result.count,
            });
        }
    }
}

export function dpIneligibilityText(
    { format, t }: EngineText,
    { kind, planLabel }: DpIneligibility,
): string {
    return t(`advisor.dpAdvice.ineligible.${kind}`, {
        plan: format.planName(planLabel),
    });
}

export function dpMoney({ format }: EngineText, cents: number): string {
    return format.currency(cents / CENTS_PER_DOLLAR, 2);
}

export function dpOwnGapText(
    text: EngineText,
    gap: DpAdviceOwnGapEntry,
): string {
    const { t } = text;
    switch (gap.kind) {
        case DpAdviceGap.ConsistencyGridTruncates: {
            return t('advisor.dpAdvice.gap.consistencyGridTruncates', {
                top: dpMoney(text, gap.lockedTopCents),
            });
        }
        case DpAdviceGap.ContinuousRiskAssumed: {
            return t('advisor.dpAdvice.gap.continuousRiskAssumed');
        }
        case DpAdviceGap.DayStopRuleNotModeled: {
            return t('advisor.dpAdvice.gap.dayStopRuleNotModeled');
        }
        case DpAdviceGap.EvalGridMisaligned: {
            return t('advisor.dpAdvice.gap.evalGridMisaligned', {
                drawdown: dpMoney(text, gap.drawdownCents),
                step: dpMoney(text, gap.stepCents),
            });
        }
        case DpAdviceGap.StateAtGridTop: {
            return t('advisor.dpAdvice.gap.stateAtGridTop');
        }
    }
}

export function fundedDpModelGapClause(
    { format, t }: EngineText,
    gap: FundedDpModelGap | StoredCalendarWeekGap,
): string {
    switch (gap.kind) {
        case FundedDpModelGapKind.CalendarWeekInactivityIgnored: {
            const write = (sessions: number) =>
                t('advisor.dpAdvice.modelGap.calendarWeekInactivity', {
                    sessions: format.exact(sessions),
                });
            if (!('message' in gap)) return write(gap.sessionsPerWeek);
            const sessions = readCalendarWeekSessions(gap.message);
            return sessions === null ? gap.message : write(sessions);
        }
        case FundedDpModelGapKind.FundedGridSaturationHigh: {
            return t('advisor.dpAdvice.modelGap.fundedGridSaturation', {
                share: format.percent(gap.shareAtOrAboveTop),
            });
        }
        case FundedDpModelGapKind.LifetimeDollarCapIgnored: {
            return t('advisor.dpAdvice.modelGap.lifetimeDollarCap', {
                cap: format.currency(gap.maxLifetimePayoutDollars),
            });
        }
        case FundedDpModelGapKind.PayoutCountTierBeyondRegimeCap: {
            return t('advisor.dpAdvice.modelGap.payoutCountTier', {
                cap: format.exact(gap.payoutRegimeCap),
                payout: format.exact(gap.fromPayoutIndex + 1),
            });
        }
        case FundedDpModelGapKind.PayoutFloorReleaseUnvalidated: {
            return t('advisor.dpAdvice.modelGap.payoutFloorRelease');
        }
        case FundedDpModelGapKind.PayoutTriggeredLockPreLockOffsetSaturates: {
            return t('advisor.dpAdvice.modelGap.payoutTriggeredLock');
        }
    }
}

export function isFundedDpModelGap(
    gap: DpAdviceGapEntry,
): gap is FundedDpModelGap | StoredCalendarWeekGap {
    return FUNDED_MODEL_GAP_KINDS.has(gap.kind);
}

export function storedDpGaps(
    gaps: readonly DpAdviceGapEntry[],
): DpAdviceGapEntry[] {
    return gaps.map((gap) =>
        gap.kind === FundedDpModelGapKind.CalendarWeekInactivityIgnored
            ? {
                  kind: gap.kind,
                  message:
                      'message' in gap
                          ? gap.message
                          : writtenCalendarWeek(gap.sessionsPerWeek),
              }
            : gap,
    );
}

export function storedDpIneligibilityText(
    text: EngineText,
    stored: string,
): string {
    const ineligibility = readDpIneligibility(stored);
    return ineligibility === null
        ? stored
        : dpIneligibilityText(text, ineligibility);
}

function storedGateResultText(text: EngineText, stored: string): string {
    const result = readDpGateResult(stored);
    return result === null ? stored : dpGateResultText(text, result);
}
