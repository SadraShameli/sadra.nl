import { errorText } from '~/lib/i18n/ErrorText';
import {
    objectiveApplicability,
    ObjectiveApplicabilityVerdict,
    RankingSurface,
} from '~/lib/prop-calculator/advisor/actions/ObjectiveApplicability';
import { applyEnginePolicy } from '~/lib/prop-calculator/advisor/EnginePolicyBuilder';
import {
    DEFAULT_RULEBOOK,
    type FundedSizingParameters,
    fundedStopRuleToDayStopRule,
} from '~/lib/prop-calculator/advisor/Rulebook';
import { SizingObjective } from '~/lib/prop-calculator/advisor/SizingObjective';
import {
    CENTS_PER_DOLLAR,
    contractsAtStop,
    type DayStopRule,
    DayStopRuleKind,
    evalContractLimit,
    flatDayPolicy,
    floorToWholeCents,
    isBelowOneContract,
    oneContractRiskToTheCent,
    policySizingOf,
    type PositionSizingConfig,
    resolvePositionSizing,
    TradingPhase,
} from '~/lib/prop-calculator/core';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import {
    type SimInputs,
    simInputsSizingIssue,
    type SimOutputs,
    simulate,
} from '~/lib/prop-calculator/simulator';
import { type UncertainValue } from '~/lib/prop-calculator/stats';
import { stableJson } from '~/lib/stableJson';

import {
    type EnginePolicy,
    LifetimePayoutCapBasis,
    RebuyLagBasis,
} from './EnginePolicy';

export enum CopySplitFundedSource {
    DefaultRulebook = 'default-rulebook',
    UserRulebook = 'user-rulebook',
}

export enum CopySplitRowKind {
    Refused = 'refused',
    Simulated = 'simulated',
}

export interface CopySplitBasis {
    readonly evalStop: DayStopRule | null;
    readonly fundedHorizonDays: number;
    readonly fundedRisk: number;
    readonly fundedRr: number;
    readonly fundedSource: CopySplitFundedSource;
    readonly fundedStop: DayStopRule;
    readonly fundedTradesPerDay: number;
    readonly isFundedRiskGiven: boolean;
    readonly isLifetimeCapUnchecked: boolean;
    readonly isSizedInContracts: boolean;
    readonly measuredRebuyLagDays: null | number;
    readonly payoutRequest: null | number;
    readonly retainedCushionRequest: null | number;
    readonly rr: number;
    readonly winrate: number;
}

export type CopySplitCandidate =
    CopySplitRefusedCandidate | CopySplitSimulatedCandidate;

export interface CopySplitFundedSizing {
    readonly parameters: FundedSizingParameters;
    readonly source: CopySplitFundedSource;
}

export interface CopySplitPlacement {
    readonly contracts: number;
    readonly placedRiskPerAccount: number;
}

export interface CopySplitRefusedCandidate {
    readonly kind: CopySplitRowKind.Refused;
    readonly reason: string;
    readonly riskPerAccount: number;
    readonly splitCount: number;
}

export type CopySplitRefusedRow = CopySplitRefusedCandidate;

export interface CopySplitResult extends RankedCopySplitRows {
    readonly basis: CopySplitBasis;
    readonly trialsPerSplit: number;
}

export type CopySplitRow = CopySplitRefusedRow | CopySplitSimulatedRow;

export interface CopySplitSimulatedCandidate {
    readonly inputs: SimInputs;
    readonly kind: CopySplitRowKind.Simulated;
    readonly placement: CopySplitPlacement | null;
    readonly riskPerAccount: number;
    readonly splitCount: number;
}

export interface CopySplitSimulatedRow {
    readonly cycleNet: UncertainValue;
    readonly daysToPassP50: number;
    readonly kind: CopySplitRowKind.Simulated;
    readonly netPerFeeDollar: null | number;
    readonly passRate: number;
    readonly placement: CopySplitPlacement | null;
    readonly riskPerAccount: number;
    readonly splitCount: number;
    readonly totalFees: number;
    readonly totalMonthlyNet: UncertainValue;
    readonly trials: number;
}

export interface RankedCopySplitRows {
    readonly indistinguishableSplits: readonly number[];
    readonly isObjectiveNotApplicable: boolean;
    readonly objective: SizingObjective;
    readonly requestedObjective: SizingObjective;
    readonly rows: readonly CopySplitRow[];
}

export const COPY_SPLIT_MIN_TRIALS = 50;
export const COPY_SPLIT_NOISE_SIGMAS = 2;
export const DEFAULT_COPY_SPLIT_FUNDED: CopySplitFundedSizing = {
    parameters: DEFAULT_RULEBOOK.funded,
    source: CopySplitFundedSource.DefaultRulebook,
};

export function copySplitBasis(
    base: SimInputs,
    policy: EnginePolicy,
    funded: CopySplitFundedSizing = DEFAULT_COPY_SPLIT_FUNDED,
): CopySplitBasis {
    return {
        evalStop: base.dayStop ?? null,
        fundedHorizonDays: base.fundedHorizonDays,
        fundedRisk: fundedRiskPerAccount(base, funded.parameters),
        fundedRr: base.fundedRrRatio ?? base.rrRatio,
        fundedSource: funded.source,
        fundedStop: fundedStopRuleToDayStopRule(funded.parameters.stopRule),
        fundedTradesPerDay: base.fundedTradesPerDay ?? base.tradesPerDay,
        isFundedRiskGiven: base.fundedRiskPerTrade !== undefined,
        isLifetimeCapUnchecked:
            policy.lifetimePayoutCapBasis ===
            LifetimePayoutCapBasis.LiveTriggersNotChecked,
        isSizedInContracts:
            resolvePositionSizing(base.instrument, base.stopPoints) !== null,
        measuredRebuyLagDays:
            policy.rebuyLagBasis === RebuyLagBasis.AssumedZero
                ? null
                : policy.rebuyLagDays,
        payoutRequest:
            policy.payoutRequestOverride ?? base.payoutRequestSize ?? null,
        retainedCushionRequest: policy.retainedCushionRequest,
        rr: base.rrRatio,
        winrate: base.winrate,
    };
}

export function copySplitBasisLines(
    text: EngineText,
    basis: CopySplitBasis,
): readonly string[] {
    const { format, t } = text;
    return [
        t('advisor.copySplit.strategy', {
            days: format.exact(basis.fundedHorizonDays),
            rr: format.exact(basis.rr),
            winrate: format.fixed(basis.winrate * 100, 0),
        }),
        fundedRiskLine(text, basis),
        t('advisor.copySplit.fundedStrategy', {
            rr: format.exact(basis.fundedRr),
            trades: format.exact(basis.fundedTradesPerDay),
        }),
        payoutLine(text, basis),
        ...dayStopBasisLines(text, basis),
        basis.measuredRebuyLagDays === null
            ? t('advisor.copySplit.rebuyLagZero')
            : t('advisor.copySplit.rebuyLagMeasured', {
                  days: format.exact(basis.measuredRebuyLagDays),
              }),
        ...(basis.isLifetimeCapUnchecked
            ? [t('advisor.copySplit.lifetimeCapNotChecked')]
            : []),
        ...(basis.isSizedInContracts
            ? []
            : [t('advisor.copySplit.noPositionSizing')]),
        t('advisor.copySplit.sameTrades'),
    ];
}

export function copySplitCandidates(
    base: SimInputs,
    policy: EnginePolicy,
    totalRisk: number,
    splits: readonly number[],
    funded: CopySplitFundedSizing = DEFAULT_COPY_SPLIT_FUNDED,
): CopySplitCandidate[] {
    assertValidSplits(totalRisk, splits);
    const trials = copySplitTrials(base.trials, splits);
    const positionSizing = resolvePositionSizing(
        base.instrument,
        base.stopPoints,
    );
    return splits.map((splitCount) =>
        candidateFor(
            base,
            policy,
            positionSizing,
            splitCount,
            totalRisk / splitCount,
            trials,
            funded,
        ),
    );
}

export function copySplitTrials(
    trialBudget: number,
    splits: readonly number[],
): number {
    const accounts = splits.reduce((sum, split) => sum + split, 0);
    return Math.max(
        COPY_SPLIT_MIN_TRIALS,
        Math.floor(trialBudget / Math.max(1, accounts)),
    );
}

export function rankCopySplitRows(
    rows: readonly CopySplitRow[],
    requestedObjective: SizingObjective,
): RankedCopySplitRows {
    const applicability = objectiveApplicability(
        requestedObjective,
        RankingSurface.CopySplit,
    );
    const objective = applicability.effectiveObjective;
    const simulated = rows
        .filter(isSimulated)
        .toSorted((a, b) => compareRows(a, b, objective));
    const refused = rows.filter((row) => !isSimulated(row));
    return {
        indistinguishableSplits: indistinguishableFromBest(
            simulated,
            objective,
        ),
        isObjectiveNotApplicable:
            applicability.verdict ===
            ObjectiveApplicabilityVerdict.NotApplicable,
        objective,
        requestedObjective,
        rows: [...simulated, ...refused],
    };
}

export function runCopySplit(
    base: SimInputs,
    policy: EnginePolicy,
    totalRisk: number,
    splits: readonly number[],
    objective: SizingObjective,
    funded: CopySplitFundedSizing = DEFAULT_COPY_SPLIT_FUNDED,
): CopySplitResult {
    const candidates = copySplitCandidates(
        base,
        policy,
        totalRisk,
        splits,
        funded,
    );
    const rows = candidates.map((candidate): CopySplitRow =>
        candidate.kind === CopySplitRowKind.Refused
            ? candidate
            : simulatedRow(candidate, simulate(candidate.inputs)),
    );
    return {
        ...rankCopySplitRows(rows, objective),
        basis: copySplitBasis(base, policy, funded),
        trialsPerSplit: copySplitTrials(base.trials, splits),
    };
}

function assertValidSplits(totalRisk: number, splits: readonly number[]): void {
    if (!Number.isFinite(totalRisk) || totalRisk <= 0) {
        throw new RangeError(
            `copySplitCandidates: total risk must be a positive number, got ${totalRisk}`,
        );
    }
    if (splits.length === 0) {
        throw new RangeError(
            'copySplitCandidates: pass at least one split (an account count)',
        );
    }
    for (const split of splits) {
        if (!Number.isSafeInteger(split) || split < 1) {
            throw new RangeError(
                `copySplitCandidates: every split must be a whole number of accounts of at least 1, got ${split}`,
            );
        }
    }
    if (new Set(splits).size !== splits.length) {
        throw new RangeError(
            'copySplitCandidates: a split appears more than once',
        );
    }
}

function belowOneContractReason(
    riskPerAccount: number,
    positionSizing: null | PositionSizingConfig,
): null | string {
    return positionSizing === null ||
        !isBelowOneContract(riskPerAccount, positionSizing)
        ? null
        : errorText('propEngine.copySplit.belowOneContract', {
              contractRisk: oneContractRiskToTheCent(positionSizing),
              risk: floorToWholeCents(riskPerAccount),
              stop: String(positionSizing.stopPoints),
              symbol: positionSizing.instrument.symbol,
          });
}

function candidateFor(
    base: SimInputs,
    policy: EnginePolicy,
    positionSizing: null | PositionSizingConfig,
    splitCount: number,
    riskPerAccount: number,
    trials: number,
    funded: CopySplitFundedSizing,
): CopySplitCandidate {
    const refusal = belowOneContractReason(riskPerAccount, positionSizing);
    if (refusal !== null) {
        return refused(splitCount, riskPerAccount, refusal);
    }
    const inputs = applyEnginePolicy(base.plan, policy, {
        ...base,
        copyAccounts: splitCount,
        ...splitDayStops(base, splitCount, riskPerAccount, funded.parameters),
        fundedRiskPerTrade: fundedRiskPerAccount(base, funded.parameters),
        riskPerTrade: riskPerAccount,
        trials,
    });
    const sizingIssue = simInputsSizingIssue(inputs);
    if (sizingIssue !== null) {
        return refused(splitCount, riskPerAccount, sizingIssue);
    }
    return {
        inputs,
        kind: CopySplitRowKind.Simulated,
        placement: placementOf(inputs, positionSizing, riskPerAccount),
        riskPerAccount,
        splitCount,
    };
}

function compareRows(
    a: CopySplitSimulatedRow,
    b: CopySplitSimulatedRow,
    objective: SizingObjective,
): number {
    const monthly = b.totalMonthlyNet.value - a.totalMonthlyNet.value;
    const accounts = a.splitCount - b.splitCount;
    switch (objective) {
        case SizingObjective.CycleCash: {
            return b.cycleNet.value - a.cycleNet.value || monthly || accounts;
        }
        case SizingObjective.MonthlyNet:
        case SizingObjective.RuinFirst: {
            return monthly || accounts;
        }
    }
}

function dayStopBasisLines(
    text: EngineText,
    { evalStop, fundedSource, fundedStop }: CopySplitBasis,
): readonly string[] {
    const { format, t } = text;
    const stop = dayStopText(text, fundedStop);
    const fundedLine = t(
        fundedSource === CopySplitFundedSource.UserRulebook
            ? 'advisor.copySplit.fundedStopOwn'
            : 'advisor.copySplit.fundedStopDefault',
        { stop },
    );
    if (evalStop?.kind === DayStopRuleKind.AfterTarget) {
        return [
            t('advisor.copySplit.afterTargetDayCap', {
                amount: format.currency(evalStop.dollars),
                fundedStop: fundedLine,
            }),
        ];
    }
    return evalStop === null || evalStop.kind === DayStopRuleKind.None
        ? [fundedLine]
        : [
              t('advisor.copySplit.evalStop', {
                  stop: dayStopText(text, evalStop),
              }),
              fundedLine,
          ];
}

function dayStopText({ format, t }: EngineText, rule: DayStopRule): string {
    switch (rule.kind) {
        case DayStopRuleKind.AfterKLosses: {
            return t('advisor.copySplit.dayStop.afterLosses', {
                count: format.exact(rule.k),
            });
        }
        case DayStopRuleKind.AfterTarget: {
            return t('advisor.copySplit.dayStop.afterTarget', {
                amount: format.currency(rule.dollars),
            });
        }
        case DayStopRuleKind.DayGreen: {
            return t('advisor.copySplit.dayStop.dayGreen');
        }
        case DayStopRuleKind.FirstWin: {
            return t('advisor.copySplit.dayStop.firstWin');
        }
        case DayStopRuleKind.None: {
            return t('advisor.copySplit.dayStop.none');
        }
    }
}

function fundedRiskLine(
    { format, t }: EngineText,
    { fundedRisk, isFundedRiskGiven }: CopySplitBasis,
): string {
    const amount = format.currency(fundedRisk);
    return t(
        isFundedRiskGiven
            ? 'advisor.copySplit.fundedRiskGiven'
            : 'advisor.copySplit.fundedRiskFixed',
        { amount },
    );
}

function fundedRiskPerAccount(
    base: SimInputs,
    funded: FundedSizingParameters,
): number {
    return base.fundedRiskPerTrade ?? funded.riskCents / CENTS_PER_DOLLAR;
}

function indistinguishableFromBest(
    sorted: readonly CopySplitSimulatedRow[],
    objective: SizingObjective,
): number[] {
    const [best, ...rest] = sorted;
    if (best === undefined) return [];
    const bestFigure = objectiveFigure(best, objective);
    return rest
        .filter((row) => {
            const figure = objectiveFigure(row, objective);
            if (
                bestFigure.standardError === null ||
                figure.standardError === null
            ) {
                return false;
            }
            const combined = Math.hypot(
                bestFigure.standardError,
                figure.standardError,
            );
            return (
                Math.abs(bestFigure.value - figure.value) <
                COPY_SPLIT_NOISE_SIGMAS * combined
            );
        })
        .map((row) => row.splitCount);
}

function isSimulated(row: CopySplitRow): row is CopySplitSimulatedRow {
    return row.kind === CopySplitRowKind.Simulated;
}

function objectiveFigure(
    row: CopySplitSimulatedRow,
    objective: SizingObjective,
): UncertainValue {
    return objective === SizingObjective.CycleCash
        ? row.cycleNet
        : row.totalMonthlyNet;
}

function payoutLine(
    { format, t }: EngineText,
    { payoutRequest, retainedCushionRequest }: CopySplitBasis,
): string {
    return t('advisor.copySplit.payout', {
        cushion:
            retainedCushionRequest === null
                ? t('advisor.copySplit.cushionAtMinimum')
                : t('advisor.copySplit.cushionRequest', {
                      amount: format.currency(retainedCushionRequest),
                  }),
        request:
            payoutRequest === null
                ? t('advisor.copySplit.payoutRequestNotSet')
                : t('advisor.copySplit.payoutRequest', {
                      amount: format.currency(payoutRequest),
                  }),
    });
}

function placementOf(
    inputs: SimInputs,
    positionSizing: null | PositionSizingConfig,
    riskPerAccount: number,
): CopySplitPlacement | null {
    if (positionSizing === null) return null;
    const placed = contractsAtStop(
        riskPerAccount,
        positionSizing,
        evalContractLimit(
            inputs.plan.contractLimits,
            positionSizing.instrument.isMicro,
        ),
    );
    return {
        contracts: placed.contracts,
        placedRiskPerAccount: placed.placedRisk,
    };
}

function refused(
    splitCount: number,
    riskPerAccount: number,
    reason: string,
): CopySplitRefusedCandidate {
    return {
        kind: CopySplitRowKind.Refused,
        reason,
        riskPerAccount,
        splitCount,
    };
}

function simulatedRow(
    candidate: CopySplitSimulatedCandidate,
    out: SimOutputs,
): CopySplitSimulatedRow {
    return {
        cycleNet: {
            standardError: out.estimates.expectedNet.standardError,
            value: out.expectedNet,
        },
        daysToPassP50: out.daysToPassP50,
        kind: CopySplitRowKind.Simulated,
        netPerFeeDollar:
            out.expectedTotalCost > 0
                ? out.expectedNet / out.expectedTotalCost
                : null,
        passRate: out.evalPassProbability,
        placement: candidate.placement,
        riskPerAccount: candidate.riskPerAccount,
        splitCount: candidate.splitCount,
        totalFees: out.expectedTotalCost,
        totalMonthlyNet: {
            standardError: out.estimates.expectedMonthlyNet.standardError,
            value: out.expectedMonthlyNet,
        },
        trials: candidate.inputs.trials,
    };
}

function splitDayStops(
    base: SimInputs,
    splitCount: number,
    riskPerAccount: number,
    funded: FundedSizingParameters,
): Pick<SimInputs, 'dayStop' | 'evalDayPolicy'> {
    const fundedStop = fundedStopRuleToDayStopRule(funded.stopRule);
    if (base.evalDayPolicy !== undefined) return { dayStop: fundedStop };
    const evalStop = base.dayStop ?? { kind: DayStopRuleKind.None };
    const isCap = evalStop.kind === DayStopRuleKind.AfterTarget;
    if (!isCap && stableJson(evalStop) === stableJson(fundedStop)) return {};
    return {
        dayStop: fundedStop,
        evalDayPolicy: flatDayPolicy(
            riskPerAccount,
            base.tradesPerDay,
            isCap
                ? { ...evalStop, dollars: evalStop.dollars / splitCount }
                : evalStop,
            policySizingOf(TradingPhase.Eval),
        ),
    };
}
