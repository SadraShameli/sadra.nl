import {
    type AccountFromStateFigures,
    type OverviewPreviousAccount,
    type OverviewRequest,
    OverviewRequestKind,
    ValueChainStepOutcomeKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import {
    type AccountStateEventRow,
    AccountStateKind,
    type AccountStatePayoutRow,
    type AccountStateResult,
    type AccountStateSnapshotRow,
    type DayLossAccount,
    DayLossBasis,
    dayLossShareOf,
    DayLossUnmeasuredReason,
    type FirmPayoutCount,
    latestTwoSnapshots,
    type ModeledAccountRow,
    type SnapshotAccountRow,
    snapshotInputFrom,
} from '~/lib/prop-accounts';
import { type Plan, TradingPhase } from '~/lib/prop-calculator';
import {
    labelledAssumptionLines,
    nextPayoutEvidenceText,
    type NextPayoutProjection,
    NextPayoutTimingKind,
    nextPayoutTimingOf,
    type RulebookParameters,
    type SizingStage,
} from '~/lib/prop-calculator/advisor';
import {
    CreditBasis,
    MilestoneKind,
    valueGap,
} from '~/lib/prop-calculator/advisor/value';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { type UncertainValue } from '~/lib/prop-calculator/stats';

import { EngineSlotKind, engineSlotOf, type SlotEngine } from './engineSlot';
import { type OverviewText } from './OverviewText';
import {
    estimateCurrency,
    estimatePercent,
    formatTrials,
} from './uncertainText';

export enum AccountFromStateViewKind {
    Failed = 'failed',
    Pending = 'pending',
    Ready = 'ready',
    Refused = 'refused',
}

export enum MilestoneValueViewKind {
    Unavailable = 'unavailable',
    Value = 'value',
}

export interface AccountFromStateModel {
    readonly asOf: string;
    readonly creditBasis: string;
    readonly liveTransferNotes: readonly string[];
    readonly milestone: AccountFromStateMilestoneModel;
    readonly nextPayout: AccountFromStateNextPayoutModel | null;
    readonly sortValues: AccountFromStateSortValues;
    readonly stage: SizingStage.Eval | SizingStage.Funded;
    readonly startBasis: string;
    readonly trials: string;
    readonly value: AccountFromStateValueModel;
}

export type AccountFromStateView =
    | {
          readonly kind: AccountFromStateViewKind.Failed;
          readonly reason: string;
      }
    | { readonly kind: AccountFromStateViewKind.Pending }
    | {
          readonly kind: AccountFromStateViewKind.Ready;
          readonly model: AccountFromStateModel;
      }
    | {
          readonly kind: AccountFromStateViewKind.Refused;
          readonly reason: string;
      };

interface AccountFromStateMilestoneModel {
    readonly debited: null | string;
    readonly gates: readonly string[];
    readonly kind: MilestoneKind.Eval | MilestoneKind.Funded;
    readonly label: string;
    readonly received: null | string;
    readonly value: AccountFromStateMilestoneValueModel;
}

type AccountFromStateMilestoneValueModel =
    | {
          readonly creditFree: string;
          readonly creditInclusive: string;
          readonly gain: string;
          readonly kind: MilestoneValueViewKind.Value;
      }
    | {
          readonly kind: MilestoneValueViewKind.Unavailable;
          readonly text: string;
      };

interface AccountFromStateNextPayoutModel {
    readonly accountLostBeforePayout: string;
    readonly breachAtFirstPayout: string;
    readonly calendarDays: string;
    readonly payingTrials: string;
    readonly resetFee: string;
    readonly sessionDays: string;
}

interface AccountFromStateSortValues {
    readonly accountLostBeforePayout: null | number;
    readonly calendarDays: null | number;
    readonly creditFree: number;
    readonly creditInclusive: number;
}

interface AccountFromStateValueModel {
    readonly creditFree: string;
    readonly creditInclusive: string;
}

interface EvalDayLossRequestEntry {
    readonly accountId: string;
    readonly request: OverviewRequest;
}

interface PreviousAccountInputs {
    readonly accountId: string;
    readonly events: readonly AccountStateEventRow[];
    readonly firmCountAt: (asOf: string) => FirmPayoutCount | null;
    readonly payouts: readonly AccountStatePayoutRow[];
    readonly plan: Plan;
    readonly rulebook: RulebookParameters;
    readonly snapshots: readonly AccountStateSnapshotRow[];
    readonly state: AccountStateResult;
    readonly tracked: ModeledAccountRow<SnapshotAccountRow>;
}

export function accountFromStateViewOf(
    text: OverviewText,
    engineText: EngineText,
    engine: SlotEngine,
    request: OverviewRequest,
): AccountFromStateView {
    const asOf = request.account?.asOf;
    const slot = engineSlotOf(engine, request, (result) =>
        result.kind === OverviewRequestKind.AccountFromState
            ? result.figures
            : null,
    );
    switch (slot.kind) {
        case EngineSlotKind.Failed: {
            return {
                kind: AccountFromStateViewKind.Failed,
                reason: slot.reason,
            };
        }
        case EngineSlotKind.Pending: {
            return { kind: AccountFromStateViewKind.Pending };
        }
        case EngineSlotKind.Ready: {
            return asOf === undefined
                ? {
                      kind: AccountFromStateViewKind.Failed,
                      reason: text.t('fromState.noAccountState'),
                  }
                : {
                      kind: AccountFromStateViewKind.Ready,
                      model: modelOf(text, engineText, slot.figures, asOf),
                  };
        }
        case EngineSlotKind.Refused: {
            return {
                kind: AccountFromStateViewKind.Refused,
                reason: slot.reason,
            };
        }
    }
}

export function evalValueLossDollarsOf(
    entries: readonly EvalDayLossRequestEntry[],
    engine: SlotEngine,
): ReadonlyMap<string, number> {
    return new Map(
        entries.flatMap(({ accountId, request }) => {
            const slot = engineSlotOf(engine, request, (result) =>
                result.kind === OverviewRequestKind.AccountFromState
                    ? result.figures
                    : null,
            );
            if (slot.kind !== EngineSlotKind.Ready) return [];
            const { valueAtPrevious, valueNow } = slot.figures;
            return valueAtPrevious?.kind === ValueChainStepOutcomeKind.Value
                ? [
                      [
                          accountId,
                          valueAtPrevious.value.creditFree.value -
                              valueNow.creditFree.value,
                      ] as const,
                  ]
                : [];
        }),
    );
}

export function previousAccountOf(
    inputs: PreviousAccountInputs,
): null | OverviewPreviousAccount {
    const { state } = inputs;
    if (
        state.kind !== AccountStateKind.Reconstructed ||
        state.previous === null ||
        state.latest.reconstructed.kind !== TradingPhase.Eval ||
        state.previous.reconstructed.kind !== TradingPhase.Eval
    ) {
        return null;
    }
    const candidates = evalDayLossCandidateIdsOf([
        {
            accountId: inputs.accountId,
            events: inputs.events,
            paidPayouts: inputs.payouts,
            personalRulebook: inputs.rulebook,
            state,
        },
    ]);
    if (!candidates.includes(inputs.accountId)) return null;
    const { previous: snapshot } = latestTwoSnapshots(inputs.snapshots);
    const firmCount = inputs.firmCountAt(state.previous.asOf);
    if (snapshot === null || firmCount === null) return null;
    const { input, pendingPayoutCounts } = snapshotInputFrom(
        inputs.plan,
        inputs.tracked,
        snapshot,
        inputs.events,
        inputs.payouts,
        state.previous.asOf,
        firmCount,
    );
    return { account: input, pendingPayoutCounts };
}

function calendarDaysToPayoutOf(
    projection: NextPayoutProjection | null,
): null | number {
    if (projection === null) return null;
    switch (nextPayoutTimingOf(projection).kind) {
        case NextPayoutTimingKind.AlreadyEligible: {
            return 0;
        }
        case NextPayoutTimingKind.InDays: {
            return projection.expectedCalendarDaysToFirstPayout.value;
        }
        case NextPayoutTimingKind.NeedsNewSnapshot:
        case NextPayoutTimingKind.NoTrialPaid: {
            return null;
        }
    }
}

function evalDayLossCandidateIdsOf(
    accounts: readonly DayLossAccount[],
): readonly string[] {
    const share = dayLossShareOf({
        accounts,
        availableBankrollCents: null,
    });
    return [
        ...share.days.flatMap((day) =>
            day.entries
                .filter(
                    (entry) => entry.basis === DayLossBasis.EvalFeeHeuristic,
                )
                .map((entry) => entry.accountId),
        ),
        ...share.unmeasured
            .filter(
                (entry) => entry.reason === DayLossUnmeasuredReason.Unpriceable,
            )
            .map((entry) => entry.accountId),
    ];
}

function milestoneLiveTransferNotesOf(
    { t }: OverviewText,
    engineText: EngineText,
    milestone: AccountFromStateFigures['milestone'],
): readonly string[] {
    if (milestone.value.kind !== ValueChainStepOutcomeKind.Value) return [];
    const { cumulativePayoutTrigger, liveTransfer } = milestone.value.value;
    return [
        ...labelledAssumptionLines(
            engineText,
            t('fromState.milestone.valueLabel'),
            liveTransfer,
        ),
        ...labelledAssumptionLines(
            engineText,
            t('fromState.milestone.valueLabel'),
            cumulativePayoutTrigger,
        ),
        ...(liveTransfer !== undefined &&
        milestone.kind === MilestoneKind.Funded
            ? [t('fromState.milestone.requestNowTransfer')]
            : []),
    ];
}

function milestoneUnavailableText(
    { format, t }: OverviewText,
    milestone: AccountFromStateFigures['milestone'],
    reason: string,
): string {
    return milestone.breachesFloor === true && milestone.debited !== null
        ? t('fromState.milestone.unavailable.breach', {
              amount: format.currency(milestone.debited),
          })
        : t(`fromState.milestone.unavailable.${milestone.kind}`, { reason });
}

function modelOf(
    text: OverviewText,
    engineText: EngineText,
    figures: AccountFromStateFigures,
    asOf: string,
): AccountFromStateModel {
    const { format, t } = text;
    const { milestone, valueNow } = figures;
    return {
        asOf,
        creditBasis: t('fromState.creditBasis'),
        liveTransferNotes: [
            ...labelledAssumptionLines(
                engineText,
                t('fromState.valueLabel'),
                valueNow.liveTransfer,
            ),
            ...labelledAssumptionLines(
                engineText,
                t('fromState.valueLabel'),
                valueNow.cumulativePayoutTrigger,
            ),
            ...milestoneLiveTransferNotesOf(text, engineText, milestone),
        ],
        milestone: {
            debited:
                milestone.debited === null
                    ? null
                    : format.currency(milestone.debited),
            gates: milestone.unmetGates.map((gate) =>
                t(`fromState.gate.${gate}`),
            ),
            kind: milestone.kind,
            label: t(`fromState.milestone.label.${milestone.kind}`),
            received:
                milestone.received === null || milestone.breachesFloor === true
                    ? null
                    : format.currency(milestone.received),
            value:
                milestone.value.kind === ValueChainStepOutcomeKind.Unavailable
                    ? {
                          kind: MilestoneValueViewKind.Unavailable,
                          text: milestoneUnavailableText(
                              text,
                              milestone,
                              milestone.value.reason,
                          ),
                      }
                    : {
                          creditFree: estimateCurrency(
                              format,
                              milestone.value.value.creditFree,
                          ),
                          creditInclusive: estimateCurrency(
                              format,
                              milestone.value.value.creditInclusive,
                          ),
                          gain: signedEstimate(
                              format,
                              valueGap(
                                  valueNow,
                                  milestone.value.value,
                                  CreditBasis.CreditFree,
                              ),
                          ),
                          kind: MilestoneValueViewKind.Value,
                      },
        },
        nextPayout:
            figures.nextPayout === null
                ? null
                : nextPayoutModelOf(text, engineText, figures.nextPayout),
        sortValues: {
            accountLostBeforePayout:
                figures.nextPayout?.accountLostBeforeFirstPayoutProbability ??
                null,
            calendarDays: calendarDaysToPayoutOf(figures.nextPayout),
            creditFree: valueNow.creditFree.value,
            creditInclusive: valueNow.creditInclusive.value,
        },
        stage: figures.stage,
        startBasis: t('fromState.startBasis', {
            date: format.date(asOf),
        }),
        trials: formatTrials(text, figures.trials),
        value: {
            creditFree: estimateCurrency(format, valueNow.creditFree),
            creditInclusive: estimateCurrency(format, valueNow.creditInclusive),
        },
    };
}

function nextPayoutModelOf(
    { format, t }: OverviewText,
    engineText: EngineText,
    projection: NextPayoutProjection,
): AccountFromStateNextPayoutModel {
    const timing = nextPayoutTimingOf(projection);
    const timed = (
        estimate: UncertainValue,
        unit: 'calendarDays' | 'sessionDays',
    ): string => {
        switch (timing.kind) {
            case NextPayoutTimingKind.AlreadyEligible: {
                return engineText.t('advisor.nextPayout.eligibleNow');
            }
            case NextPayoutTimingKind.InDays: {
                return t(`fromState.${unit}`, {
                    error:
                        estimate.standardError === null
                            ? 'none'
                            : format.number(estimate.standardError, 1),
                    value: format.number(estimate.value, 1),
                });
            }
            case NextPayoutTimingKind.NeedsNewSnapshot: {
                return engineText.t('advisor.nextPayout.payoutAfterSnapshot');
            }
            case NextPayoutTimingKind.NoTrialPaid: {
                return engineText.t('advisor.nextPayout.noTrialPaid');
            }
        }
    };
    const breach =
        projection.firstPayoutCausedBreachProbability === null
            ? timing.kind === NextPayoutTimingKind.NeedsNewSnapshot
                ? format.notApplicable
                : engineText.t('advisor.nextPayout.noTrialPaid')
            : estimatePercent(
                  format,
                  {
                      standardError:
                          projection.firstPayoutCausedBreachStandardError,
                      value: projection.firstPayoutCausedBreachProbability,
                  },
                  projection.payingTrials,
              );
    const lost =
        projection.accountLostBeforeFirstPayoutProbability === null
            ? format.notApplicable
            : estimatePercent(
                  format,
                  {
                      standardError:
                          projection.accountLostBeforeFirstPayoutStandardError,
                      value: projection.accountLostBeforeFirstPayoutProbability,
                  },
                  projection.trials,
              );
    return {
        accountLostBeforePayout: lost,
        breachAtFirstPayout: breach,
        calendarDays: timed(
            projection.expectedCalendarDaysToFirstPayout,
            'calendarDays',
        ),
        payingTrials: nextPayoutEvidenceText(engineText, projection),
        resetFee:
            timing.kind === NextPayoutTimingKind.NeedsNewSnapshot
                ? format.notApplicable
                : timing.kind === NextPayoutTimingKind.NoTrialPaid
                  ? engineText.t('advisor.nextPayout.noTrialPaid')
                  : estimateCurrency(
                        format,
                        projection.expectedResetFeeBeforeFirstPayout,
                    ),
        sessionDays: timed(
            projection.expectedSessionDaysToFirstPayout,
            'sessionDays',
        ),
    };
}

function signedEstimate(
    format: LocaleFormat,
    estimate: UncertainValue,
): string {
    return estimateCurrency(format, estimate, format.signedCurrency);
}
