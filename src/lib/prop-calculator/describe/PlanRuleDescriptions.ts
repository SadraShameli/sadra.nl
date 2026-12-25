import {
    type AccountConclusionSource,
    CALENDAR_DAYS_PER_WEEK,
    type ConsistencyRule,
    type ContractLimitConfig,
    ContractLimitKind,
    type ContractLimits,
    type DailyLossLimitConfig,
    describeFundedResetTerms,
    describePayoutDayGate,
    type Dollars,
    DrawdownKind,
    type DrawdownStrategy,
    LifetimeCapScope,
    lifetimePayoutCountLimit,
    ONE_CENT,
    type PayoutCapRegime,
    type PayoutCapSchedule,
    PayoutCapScheduleKind,
    type PayoutCountTieredPayoutSplit,
    PayoutDayGateBasis,
    PayoutFloorEffect,
    PayoutGate,
    type Plan,
    retryPath,
    SESSION_DAYS_PER_CALENDAR_WEEK,
    TradingPhase,
} from '~/lib/prop-calculator/core';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { dailyLossLimitText } from './DailyLossLimitText';

export enum ContractUnit {
    Micro = 'micro',
    Mini = 'mini',
}

export enum PlanRuleSegmentKind {
    ActivationFee = 'activation-fee',
    Conclusion = 'conclusion',
    Drawdown = 'drawdown',
    EvalBreach = 'eval-breach',
    EvalConsistency = 'eval-consistency',
    EvalContracts = 'eval-contracts',
    EvalDailyLossLimit = 'eval-daily-loss-limit',
    EvalDrawdown = 'eval-drawdown',
    EvalFee = 'eval-fee',
    EvalTime = 'eval-time',
    FirstPayoutGate = 'first-payout-gate',
    FundedBreach = 'funded-breach',
    FundedConsistency = 'funded-consistency',
    FundedContracts = 'funded-contracts',
    FundedDailyLossLimit = 'funded-daily-loss-limit',
    FundedDrawdown = 'funded-drawdown',
    InstantFunded = 'instant-funded',
    MinPayoutRequest = 'min-payout-request',
    MinTradingDays = 'min-trading-days',
    MonthlyFee = 'monthly-fee',
    PayoutBuffer = 'payout-buffer',
    PayoutCap = 'payout-cap',
    PayoutDayGate = 'payout-day-gate',
    PayoutLadder = 'payout-ladder',
    PayoutProfitShare = 'payout-profit-share',
    PayoutSplit = 'payout-split',
    PerCyclePayoutGate = 'per-cycle-payout-gate',
    ProfitTarget = 'profit-target',
    QualifyingDay = 'qualifying-day',
    ResetFee = 'reset-fee',
}

export interface PlanConsistencyLabels {
    readonly eval: null | string;
    readonly funded: null | string;
}

export type PlanRuleLine = readonly PlanRuleSegment[];

export interface PlanRuleSegment {
    readonly kind: PlanRuleSegmentKind;
    readonly term: null | string;
    readonly value: string;
}

const UNKNOWN_COUNT = '?';

export function describeDll(
    text: EngineText,
    config: DailyLossLimitConfig,
    isTerminating: boolean,
): string {
    const limit = dailyLossLimitText(text, config);
    return isTerminating
        ? text.t('describe.dailyLossLimit.terminating', { limit })
        : limit;
}

export function describeFundedContracts(
    { t }: EngineText,
    config: ContractLimitConfig | null,
    unit: ContractUnit,
): string {
    if (config === null) {
        return t('describe.segmentValue.flatContracts', {
            count: UNKNOWN_COUNT,
            unit,
        });
    }
    switch (config.kind) {
        case ContractLimitKind.Flat: {
            return t('describe.segmentValue.flatContracts', {
                count: String(config.maxContracts),
                unit,
            });
        }
        case ContractLimitKind.Tiered: {
            return t('describe.segmentValue.tieredContracts', {
                count: String(
                    config.tiers.at(-1)?.maxContracts ?? UNKNOWN_COUNT,
                ),
                unit,
            });
        }
    }
}

export function describePayoutSplit(
    { format, t }: EngineText,
    split: PayoutCountTieredPayoutSplit,
): string {
    const steps = split.schedule;
    if (steps.length === 1) {
        return format.percent(steps[0]?.tiers[0]?.traderShare ?? 0, 0);
    }
    return steps
        .map((step, index) => {
            const share = format.percent(step.tiers[0]?.traderShare ?? 0, 0);
            const first = format.exact(step.fromPayoutIndex + 1);
            const next = steps[index + 1];
            if (next === undefined) {
                return t('describe.segmentValue.splitFrom', { first, share });
            }
            const last = format.exact(next.fromPayoutIndex);
            return first === last
                ? t('describe.segmentValue.splitOne', { payout: first, share })
                : t('describe.segmentValue.splitRange', {
                      first,
                      last,
                      share,
                  });
        })
        .join(', ');
}

export function describePlanRules(
    text: EngineText,
    plan: Plan,
): readonly PlanRuleLine[] {
    const { format, t } = text;
    const consistency = planConsistencyLabels(text, plan);
    const limits = plan.contractLimits;
    const evalDrawdownText = describeDrawdown(
        text,
        plan.drawdown,
        plan.accountSize,
        PayoutFloorEffect.None,
    );
    const fundedDrawdownText = describeDrawdown(
        text,
        plan.fundedDrawdown,
        plan.accountSize,
        plan.payoutFloorEffect,
    );
    const hasSeparateFundedDrawdown =
        !plan.isInstantFunded && evalDrawdownText !== fundedDrawdownText;
    const payoutCap = payoutCapSegment(text, plan.payoutCapSchedule());
    const bufferBalance = plan.payoutBufferBalance();

    return [
        [
            plan.isInstantFunded
                ? segment(
                      PlanRuleSegmentKind.InstantFunded,
                      null,
                      t('describe.segmentValue.instantFunded'),
                  )
                : segment(
                      PlanRuleSegmentKind.ProfitTarget,
                      t('describe.segmentTerm.profitTarget'),
                      format.currency(plan.profitTarget),
                  ),
            plan.isInstantFunded
                ? segment(
                      PlanRuleSegmentKind.Drawdown,
                      t('describe.segmentTerm.drawdown'),
                      fundedDrawdownText,
                  )
                : hasSeparateFundedDrawdown
                  ? segment(
                        PlanRuleSegmentKind.EvalDrawdown,
                        t('describe.segmentTerm.evalDrawdown'),
                        evalDrawdownText,
                    )
                  : segment(
                        PlanRuleSegmentKind.Drawdown,
                        t('describe.segmentTerm.drawdown'),
                        evalDrawdownText,
                    ),
            segment(
                PlanRuleSegmentKind.MinTradingDays,
                t('describe.segmentTerm.minTradingDays'),
                plan.isInstantFunded
                    ? t('describe.segmentValue.unusedTradingDays', {
                          days: format.exact(plan.minTradingDays),
                      })
                    : String(plan.minTradingDays),
            ),
            ...evalTimeSegments(text, plan),
        ],
        ...(hasSeparateFundedDrawdown
            ? [
                  [
                      segment(
                          PlanRuleSegmentKind.FundedDrawdown,
                          t('describe.segmentTerm.fundedDrawdown'),
                          fundedDrawdownText,
                      ),
                  ],
              ]
            : []),
        [
            segment(
                PlanRuleSegmentKind.EvalDailyLossLimit,
                t('describe.segmentTerm.evalDailyLossLimit'),
                plan.isInstantFunded
                    ? format.notApplicable
                    : describeDll(
                          text,
                          plan.evalDailyLossLimit,
                          plan.isDailyLossLimitTerminating(TradingPhase.Eval),
                      ),
            ),
            segment(
                PlanRuleSegmentKind.FundedDailyLossLimit,
                t('describe.segmentTerm.fundedDailyLossLimit'),
                describeDll(
                    text,
                    plan.fundedDailyLossLimit,
                    plan.isDailyLossLimitTerminating(TradingPhase.Funded),
                ),
            ),
            segment(
                PlanRuleSegmentKind.EvalConsistency,
                t('describe.segmentTerm.evalConsistency'),
                plan.isInstantFunded
                    ? format.notApplicable
                    : (consistency.eval ?? t('describe.segmentValue.none')),
            ),
            segment(
                PlanRuleSegmentKind.FundedConsistency,
                t('describe.segmentTerm.funded'),
                consistency.funded ?? t('describe.segmentValue.none'),
            ),
        ],
        [
            segment(
                PlanRuleSegmentKind.EvalContracts,
                t('describe.segmentTerm.contracts'),
                describeEvalLimits(text, plan, limits),
            ),
            segment(
                PlanRuleSegmentKind.FundedContracts,
                t('describe.segmentTerm.funded'),
                describeFundedLimits(text, limits),
            ),
        ],
        [
            segment(
                PlanRuleSegmentKind.EvalFee,
                t('describe.segmentTerm.evalFee'),
                format.currency(plan.fees.oneTimeEval),
            ),
            segment(
                PlanRuleSegmentKind.ActivationFee,
                t('describe.segmentTerm.activationFee'),
                format.currency(plan.fees.activation),
            ),
            segment(
                PlanRuleSegmentKind.MonthlyFee,
                t('describe.segmentTerm.monthlyFee'),
                format.currency(plan.fees.monthlySubscription),
            ),
            segment(
                PlanRuleSegmentKind.ResetFee,
                t('describe.segmentTerm.resetFee'),
                format.currency(plan.fees.reset),
            ),
        ],
        [
            segment(
                PlanRuleSegmentKind.PayoutSplit,
                t('describe.segmentTerm.payoutSplit'),
                describePayoutSplit(text, plan.payoutSplit),
            ),
            segment(
                PlanRuleSegmentKind.FirstPayoutGate,
                t('describe.segmentTerm.firstPayout'),
                format.currency(plan.minPayoutProfit),
            ),
            ...(plan.minPayoutProfitPerCycle === null
                ? []
                : [
                      segment(
                          PlanRuleSegmentKind.PerCyclePayoutGate,
                          t('describe.segmentTerm.sinceLastPayout'),
                          describePerCyclePayoutGate(
                              text,
                              plan.minPayoutProfitPerCycle,
                          ),
                      ),
                  ]),
            segment(
                PlanRuleSegmentKind.MinPayoutRequest,
                t('describe.segmentTerm.minRequest'),
                format.currency(plan.minPayoutRequest),
            ),
            segment(
                PlanRuleSegmentKind.PayoutDayGate,
                t('describe.segmentTerm.dayGate'),
                describePayoutDayGate(text, plan),
            ),
            ...qualifyingDaySegments(text, plan),
        ],
        ...(bufferBalance === null
            ? []
            : [
                  [
                      segment(
                          PlanRuleSegmentKind.PayoutBuffer,
                          t('describe.segmentTerm.payoutBuffer'),
                          t('describe.segmentValue.payoutBuffer', {
                              balance: format.currency(bufferBalance),
                          }),
                      ),
                  ],
              ]),
        ...(payoutCap === null ? [] : [[payoutCap]]),
        ...(plan.payoutLadder
            ? [
                  [
                      segment(
                          PlanRuleSegmentKind.PayoutLadder,
                          t('describe.segmentTerm.payoutLadder'),
                          t('describe.segmentValue.payoutLadder', {
                              minimum: format.currency(
                                  plan.payoutLadder.minRequestAmount,
                              ),
                              steps: plan.payoutLadder.steps
                                  .map((step) =>
                                      format.wholeOrCentsCurrency(step),
                                  )
                                  .join(', '),
                          }),
                      ),
                  ],
              ]
            : []),
        ...(plan.payoutProfitShare === null
            ? []
            : [
                  [
                      segment(
                          PlanRuleSegmentKind.PayoutProfitShare,
                          t('describe.segmentTerm.perRequestCap'),
                          t('describe.segmentValue.cycleProfitShare', {
                              share: format.percent(plan.payoutProfitShare, 0),
                          }),
                      ),
                  ],
              ]),
        [
            segment(
                PlanRuleSegmentKind.EvalBreach,
                t('describe.segmentTerm.evalBreach'),
                plan.isInstantFunded
                    ? format.notApplicable
                    : describeRetry(text, plan),
            ),
            segment(
                PlanRuleSegmentKind.FundedBreach,
                t('describe.segmentTerm.funded'),
                plan.fundedReset === null
                    ? t('describe.segmentValue.noFundedReset')
                    : t('describe.segmentValue.fundedReset', {
                          closed: t('describe.segmentValue.closedAccount'),
                          terms: describeFundedResetTerms(
                              text,
                              plan.fundedReset,
                          ),
                      }),
            ),
            segment(
                PlanRuleSegmentKind.Conclusion,
                null,
                describeConclusion(text, plan),
            ),
        ],
    ];
}

export function describeShare(
    text: EngineText,
    rule: ConsistencyRule | null | undefined,
): string {
    return (
        consistencyShareLabel(text, rule) ??
        text.t('describe.segmentValue.none')
    );
}

export function evalTimeText(
    { format, t }: EngineText,
    { maxEvalTradingDays }: Pick<Plan, 'maxEvalTradingDays'>,
): null | string {
    return maxEvalTradingDays === null
        ? null
        : t('describe.segmentValue.evalTime', {
              calendarDays: format.count(
                  Math.ceil(
                      (maxEvalTradingDays * CALENDAR_DAYS_PER_WEEK) /
                          SESSION_DAYS_PER_CALENDAR_WEEK,
                  ),
              ),
              tradingDays: format.count(maxEvalTradingDays),
          });
}

export function formatPlanRuleLine(line: PlanRuleLine): string {
    return line
        .map((part) =>
            part.term === null ? part.value : `${part.term} ${part.value}`,
        )
        .join(' | ');
}

export function planConsistencyLabels(
    text: EngineText,
    plan: Plan,
): PlanConsistencyLabels {
    return {
        eval: plan.isInstantFunded
            ? null
            : consistencyShareLabel(text, plan.evalConsistencyRule()),
        funded: consistencyShareLabel(text, plan.fundedConsistencyRule()),
    };
}

function consistencyShareLabel(
    text: EngineText,
    rule: ConsistencyRule | null | undefined,
): null | string {
    return rule === null || rule === undefined ? null : rule.shareLabel(text);
}

function describeConclusion(text: EngineText, plan: Plan): string {
    const { format, t } = text;
    const conclusion = plan.lifetimeConclusion;
    const dollarCap = conclusion.maxLifetimePayoutDollars;
    const [first, second] = [
        describePayoutCountLimit(text, conclusion),
        dollarCap === null || conclusion.dollarCapScope === null
            ? null
            : t('describe.segmentValue.lifetimeDollars', {
                  amount: format.currency(dollarCap),
                  scope: dollarCapScopeNote(
                      text,
                      plan,
                      conclusion.dollarCapScope,
                  ),
              }),
    ].filter((limit) => limit !== null);
    if (first === undefined) return t('describe.segmentValue.noLifetimeLimit');
    return second === undefined
        ? t('describe.segmentValue.conclusion', { limit: first })
        : t('describe.segmentValue.conclusionEither', { first, second });
}

function describeDrawdown(
    text: EngineText,
    drawdown: DrawdownStrategy,
    startingBalance: number,
    payoutFloorEffect: PayoutFloorEffect,
): string {
    const { format, t } = text;
    const base = t('describe.segmentValue.drawdown', {
        amount: format.currency(drawdown.amount),
        kind: t(`describe.drawdownKind.${drawdown.kind}`),
    });
    const lock = drawdown.lock;
    if (lock === undefined) {
        return t(`describe.payoutFloorEffect.${payoutFloorEffect}`, {
            drawdown:
                drawdown.kind === DrawdownKind.Static
                    ? base
                    : t('describe.segmentValue.drawdownNotLocked', {
                          drawdown: base,
                      }),
        });
    }
    const floor = describeLockFloor(
        text,
        lock.lockedThreshold(startingBalance) - startingBalance,
    );
    return lock.atProfit === null
        ? t('describe.segmentValue.drawdownLockedOnPayout', {
              drawdown: base,
              floor,
          })
        : t(`describe.payoutFloorEffect.${payoutFloorEffect}`, {
              drawdown: t('describe.segmentValue.drawdownLockedAtProfit', {
                  drawdown: base,
                  floor,
                  profit: format.currency(lock.atProfit),
              }),
          });
}

function describeEvalLimits(
    { format, t }: EngineText,
    plan: Plan,
    limits: ContractLimits | null,
): string {
    if (plan.isInstantFunded) return format.notApplicable;
    return limits
        ? t('describe.segmentValue.contractLimits', {
              micros: String(limits.evalMicros ?? UNKNOWN_COUNT),
              minis: String(limits.evalMinis),
          })
        : t('describe.segmentValue.notRecorded');
}

function describeFundedLimits(
    text: EngineText,
    limits: ContractLimits | null,
): string {
    if (
        limits === null ||
        (limits.fundedMinis === null && limits.fundedMicros === null)
    ) {
        return text.t('describe.segmentValue.unpublished');
    }
    const { fundedMicros: micros, fundedMinis: minis } = limits;
    if (
        minis?.kind === ContractLimitKind.Flat &&
        micros?.kind === ContractLimitKind.Flat
    ) {
        return text.t('describe.segmentValue.contractLimits', {
            micros: String(micros.maxContracts),
            minis: String(minis.maxContracts),
        });
    }
    if (
        minis?.kind === ContractLimitKind.Tiered &&
        micros?.kind === ContractLimitKind.Tiered
    ) {
        return text.t('describe.segmentValue.tieredContractLimits', {
            micros: String(micros.tiers.at(-1)?.maxContracts ?? UNKNOWN_COUNT),
            minis: String(minis.tiers.at(-1)?.maxContracts ?? UNKNOWN_COUNT),
        });
    }
    return `${describeFundedContracts(text, limits.fundedMinis, ContractUnit.Mini)} / ${describeFundedContracts(text, limits.fundedMicros, ContractUnit.Micro)}`;
}

function describeLockFloor({ format, t }: EngineText, offset: number): string {
    if (offset === 0) return t('describe.segmentValue.breakeven');
    return t(
        offset > 0
            ? 'describe.segmentValue.aboveStart'
            : 'describe.segmentValue.belowStart',
        { amount: format.currency(Math.abs(offset)) },
    );
}

function describePayoutCapRegime(
    { format, t }: EngineText,
    regime: PayoutCapRegime,
): string {
    const parts = [
        regime.balanceShareCap === null
            ? null
            : t('describe.segmentValue.payoutCapShare', {
                  share: format.percent(regime.balanceShareCap, 0),
              }),
        regime.requestCap === null
            ? null
            : t('describe.segmentValue.payoutCapRequest', {
                  amount: format.currency(regime.requestCap),
              }),
    ].filter((part) => part !== null);
    return parts.length === 0
        ? t('describe.segmentValue.uncapped')
        : parts.join(', ');
}

function describePayoutCountLimit(
    { format, t }: EngineText,
    conclusion: AccountConclusionSource,
): null | string {
    const limit = lifetimePayoutCountLimit(conclusion);
    if (limit === null) return null;
    const count = format.exact(limit.count);
    switch (limit.gate) {
        case PayoutGate.AccountConcluded: {
            return t('describe.segmentValue.lifetimePayouts', { count });
        }
        case PayoutGate.LadderExhausted: {
            return t('describe.segmentValue.payoutLadderSteps', { count });
        }
    }
}

function describePerCyclePayoutGate(
    { format, t }: EngineText,
    minimum: Dollars,
): string {
    return minimum <= ONE_CENT
        ? t('describe.segmentValue.minRequestAbove', {
              amount: format.currency(0),
          })
        : t('describe.segmentValue.minRequestAtLeast', {
              amount: format.wholeOrCentsCurrency(minimum),
          });
}

function describeRetry({ format, t }: EngineText, plan: Plan): string {
    return t('describe.segmentValue.retryCost', {
        fee: format.currency(plan.retryFee()),
        retry: retryPath(plan.fees),
    });
}

function dollarCapScopeNote(
    { t }: EngineText,
    plan: Plan,
    scope: LifetimeCapScope,
): string {
    switch (scope) {
        case LifetimeCapScope.PerAccount: {
            return t('describe.lifetimeCapScope.perAccount');
        }
        case LifetimeCapScope.PerUserAcrossVariant: {
            return 'variant' in plan.id
                ? t('describe.lifetimeCapScope.perUserAcrossVariant', {
                      variant: titleCaseFromKebab(plan.id.variant),
                  })
                : t('describe.lifetimeCapScope.perUserAcrossPlan');
        }
        case LifetimeCapScope.Unconfirmed: {
            return t('describe.lifetimeCapScope.unconfirmed');
        }
    }
}

function evalTimeSegments(
    text: EngineText,
    plan: Plan,
): readonly PlanRuleSegment[] {
    const value = evalTimeText(text, plan);
    return value === null
        ? []
        : [
              segment(
                  PlanRuleSegmentKind.EvalTime,
                  text.t('describe.segmentTerm.evalTime'),
                  value,
              ),
          ];
}

function payoutCapSegment(
    text: EngineText,
    schedule: PayoutCapSchedule,
): null | PlanRuleSegment {
    const { format, t } = text;
    switch (schedule.kind) {
        case PayoutCapScheduleKind.ByPayoutCount: {
            return segment(
                PlanRuleSegmentKind.PayoutCap,
                t('describe.segmentTerm.payoutCap'),
                t('describe.segmentValue.payoutCapByPayout', {
                    steps: schedule.steps
                        .map((step) =>
                            t('describe.segmentValue.fromPayout', {
                                cap: describePayoutCapRegime(text, step.regime),
                                payout: format.exact(step.from + 1),
                            }),
                        )
                        .join('; '),
                }),
            );
        }
        case PayoutCapScheduleKind.ByQualifyingDays: {
            return segment(
                PlanRuleSegmentKind.PayoutCap,
                t('describe.segmentTerm.payoutCap'),
                t('describe.segmentValue.payoutCapByQualifyingDays', {
                    steps: schedule.steps
                        .map((step) =>
                            t('describe.segmentValue.fromQualifyingDay', {
                                cap: describePayoutCapRegime(text, step.regime),
                                day: format.exact(step.from),
                            }),
                        )
                        .join('; '),
                }),
            );
        }
        case PayoutCapScheduleKind.Flat: {
            return schedule.regime.balanceShareCap === null &&
                schedule.regime.requestCap === null
                ? null
                : segment(
                      PlanRuleSegmentKind.PayoutCap,
                      t('describe.segmentTerm.payoutCap'),
                      describePayoutCapRegime(text, schedule.regime),
                  );
        }
    }
}

function qualifyingDaySegments(
    { format, t }: EngineText,
    plan: Plan,
): PlanRuleSegment[] {
    switch (plan.payoutDayGateBasis) {
        case PayoutDayGateBasis.CalendarDaysSinceFirstTradeOfCycle:
        case PayoutDayGateBasis.CalendarDaysSinceFirstTradeOrPayout: {
            return [];
        }
        case PayoutDayGateBasis.QualifyingDaysSincePassOrPayout: {
            return [
                segment(
                    PlanRuleSegmentKind.QualifyingDay,
                    null,
                    plan.minQualifyingDayProfit === null
                        ? t('describe.segmentValue.anyDayCounts')
                        : t('describe.segmentValue.winningDay', {
                              amount: format.currency(
                                  plan.minQualifyingDayProfit,
                              ),
                          }),
                ),
            ];
        }
    }
}

function segment(
    kind: PlanRuleSegmentKind,
    term: null | string,
    value: string,
): PlanRuleSegment {
    return { kind, term, value };
}

const KEBAB_SEGMENT_ACRONYMS = new Set(['dll', 'eod']);

function titleCaseFromKebab(value: string): string {
    return value
        .split('-')
        .map((word) =>
            KEBAB_SEGMENT_ACRONYMS.has(word)
                ? word.toUpperCase()
                : `${word.charAt(0).toUpperCase()}${word.slice(1)}`,
        )
        .join(' ');
}
