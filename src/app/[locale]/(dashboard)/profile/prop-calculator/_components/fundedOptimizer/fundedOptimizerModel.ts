import type { CalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';

import {
    buildSimInputs,
    type SimInputsSource,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorSimInputs';
import { FundedColumn } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/fundedOptimizer/FundedColumn';
import { shownMargin } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/shownMargin';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import {
    clampFundedSweepTrials,
    type FundedSweepBaseInputs,
    type FundedSweepBuiltResult,
    type FundedSweepProgress,
    type FundedSweepRequest,
    type FundedSweepResult,
    MAX_FUNDED_SWEEP_TRIALS,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/fundedSweepWorkerMessages';
import {
    CENTS_PER_DOLLAR,
    DayStopRuleKind,
    findFirm,
    fraction,
    points,
    resolvePositionSizing,
    serializePlanId,
    withPlanOptIns,
} from '~/lib/prop-calculator';
import {
    applyEnginePolicy,
    buildEnginePolicy,
    type EnginePolicy,
    enginePolicySchema,
    type RulebookParameters,
    SizingObjective,
} from '~/lib/prop-calculator/advisor';
import {
    objectiveApplicability,
    RankingSurface,
} from '~/lib/prop-calculator/advisor/actions';
import { type Plan } from '~/lib/prop-calculator/core';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import {
    buildFundedCandidates,
    DEFAULT_FUNDED_FLAT_CANDIDATES,
    FundedCandidateBuildKind,
    fundedCandidateKey,
    FundedCandidateLabelKind,
    fundedCandidateLabelText,
    fundedPlacementNotes,
    fundedRowCells,
    fundedRowStandardErrors,
    FundedSortKey,
    fundedSortOfObjective,
    type FundedSweepRow,
    sortFundedResults,
    survivorCount,
} from '~/lib/prop-calculator/optimize';
import {
    liveTransferContinuationNotes,
    liveTransferDisclosureLines,
    type SimInputs,
    simulate,
} from '~/lib/prop-calculator/simulator';
import { dayPolicySchema } from '~/lib/schemas/url';

export type FundedOptimizerCalculatorInputs = Pick<
    CalculatorState,
    'liveTransferHazard'
> &
    SimInputsSource;

export interface FundedOptimizerRow {
    readonly cells: readonly string[];
    readonly id: string;
    readonly sortValues: readonly (number | undefined)[];
    readonly standardErrors: readonly (null | string)[];
}

export function fundedOptimizerLiveTransferLines(
    engineText: EngineText,
    plan: Plan,
    hazard: number,
    rows: readonly FundedSweepRow[],
): readonly string[] {
    const [first] = rows;
    if (first === undefined || hazard <= 0) return [];
    const continuation = first.out.liveTransferContinuation;
    return liveTransferDisclosureLines(engineText, {
        continuation,
        hazard,
        notes: liveTransferContinuationNotes(plan, continuation),
        sentLiveShare: null,
    });
}

export function fundedOptimizerPlacementNotes(
    { t }: ToolPagesText,
    engineText: EngineText,
    plan: Plan,
    request: FundedSweepRequest,
    result: FundedSweepBuiltResult,
): readonly string[] {
    const positionSizing = resolvePositionSizing(
        request.base.instrument,
        request.base.stopPoints,
    );
    return positionSizing === null
        ? [t('fundedOptimizer.percentNeedsStop')]
        : fundedPlacementNotes(
              engineText,
              result,
              positionSizing,
              withPlanOptIns(plan, request.optIns),
          );
}

export function fundedOptimizerPolicyText(
    { format, t }: ToolPagesText,
    inputs: FundedOptimizerCalculatorInputs,
    request: FundedSweepRequest,
): string {
    const { minRetainedCushion, payoutRequestSize } = fundedSweepSimInputs(
        inputs.plan,
        request,
    );
    if (minRetainedCushion === undefined || payoutRequestSize === undefined) {
        throw new Error('the funded sweep runs without a cushion or a payout');
    }
    const isOwnCushion = inputs.retainedCushion !== null;
    const isOwnPayout = inputs.payoutRequestSize !== null;
    return t('fundedOptimizer.basis', {
        cushion: format.currency(minRetainedCushion),
        payout: format.currency(payoutRequestSize),
        source:
            isOwnCushion && isOwnPayout
                ? 'own'
                : isOwnCushion || isOwnPayout
                  ? 'mixed'
                  : 'rulebook',
    });
}

export function fundedOptimizerRequest(
    inputs: FundedOptimizerCalculatorInputs,
    rulebook: RulebookParameters,
): FundedSweepRequest {
    const { evalDayPolicy, plan, ...simBase } = buildSimInputs(inputs);
    const { policy: builtPolicy } = buildEnginePolicy({
        accountPolicy: findFirm(plan.id.firm)?.accountPolicy,
        fundedHorizonDays: inputs.fundedHorizonDays,
        measuredRebuyLag: null,
        plan,
        positionSizing:
            inputs.instrument === null || inputs.stopPoints === null
                ? null
                : {
                      instrument: inputs.instrument,
                      stopPoints: points(inputs.stopPoints),
                  },
        rulebook,
    });
    const effectivePayoutRequestSize =
        inputs.payoutRequestSize ??
        rulebook.payout.requestCents / CENTS_PER_DOLLAR;
    const policy: EnginePolicy = enginePolicySchema.parse({
        ...builtPolicy,
        payoutRequestOverride: effectivePayoutRequestSize,
        retainedCushionRequest:
            inputs.retainedCushion ?? builtPolicy.retainedCushionRequest,
    });
    const base: FundedSweepBaseInputs = {
        ...simBase,
        liveTransferHazard:
            inputs.liveTransferHazard > 0
                ? fraction(inputs.liveTransferHazard)
                : undefined,
        payoutRequestSize: effectivePayoutRequestSize,
        trials: clampFundedSweepTrials(inputs.trials),
    };
    return {
        base,
        evalLadder:
            evalDayPolicy === undefined
                ? null
                : dayPolicySchema.parse(evalDayPolicy),
        firmId: plan.id.firm,
        optIns: {
            takesFundedReset: inputs.takesFundedReset,
            takesOneTimeEarlyWithdrawal: inputs.takesOneTimeEarlyWithdrawal,
        },
        planSerial: serializePlanId(plan.id),
        policy,
    };
}

export function fundedOptimizerRows(
    engineText: EngineText,
    results: readonly FundedSweepRow[],
    sort: FundedSortKey,
    trials: number,
): FundedOptimizerRow[] {
    const { format } = engineText;
    return sortFundedResults(results, sort).map((row) => ({
        cells: fundedRowCells(
            engineText,
            fundedCandidateLabelText(engineText, row.candidate.label),
            row.out,
            trials,
        ).with(
            FundedColumn.Survivors,
            format.simulatedShare(
                survivorCount(row.out, trials) / trials,
                trials,
            ),
        ),
        id: fundedCandidateKey(row.candidate.label),
        sortValues: fundedSortValuesOf(row, trials),
        standardErrors: fundedRowStandardErrors(engineText, row.out, trials)
            .with(
                FundedColumn.Survivors,
                format.percent(
                    row.out.estimates.fundedSurvivalProbability.standardError,
                ),
            )
            .map((margin) => shownMargin(format, margin)),
    }));
}

export function fundedOptimizerSort(objective: SizingObjective): FundedSortKey {
    const { effectiveObjective } = objectiveApplicability(
        objective,
        RankingSurface.FundedRiskSweep,
    );
    return fundedSortOfObjective(
        effectiveObjective === SizingObjective.CycleCash
            ? SizingObjective.CycleCash
            : SizingObjective.MonthlyNet,
    );
}

export function fundedOptimizerSweep(
    plan: Plan,
    request: FundedSweepRequest,
    onProgress?: (progress: FundedSweepProgress) => void,
): FundedSweepResult {
    const resolvedPlan = withPlanOptIns(plan, request.optIns);
    const positionSizing = resolvePositionSizing(
        request.base.instrument,
        request.base.stopPoints,
    );
    const build = buildFundedCandidates({
        flat: DEFAULT_FUNDED_FLAT_CANDIDATES,
        fundedLadder: null,
        percent: undefined,
        plan: resolvedPlan,
        positionSizing,
        stopRule: request.base.dayStop ?? { kind: DayStopRuleKind.None },
    });
    if (build.kind === FundedCandidateBuildKind.Refused) {
        return {
            kind: FundedCandidateBuildKind.Refused,
            refusal: build.refusal,
        };
    }
    const base = fundedSweepSimInputs(plan, request);
    const total = build.candidates.length;
    const rows: FundedSweepRow[] = [];
    for (const candidate of build.candidates) {
        rows.push({
            candidate,
            out: simulate({ ...base, ...candidate.overrides }),
        });
        onProgress?.({ completed: rows.length, total });
    }
    return {
        flatsBelowOneContract: build.flatsBelowOneContract,
        kind: FundedCandidateBuildKind.Built,
        placedFlats: build.placedFlats,
        rows,
    };
}

export function fundedOptimizerTrialsNote(
    { format, t }: ToolPagesText,
    requested: number,
): null | string {
    return requested > MAX_FUNDED_SWEEP_TRIALS
        ? t('fundedOptimizer.trialsReduced', {
              max: format.count(MAX_FUNDED_SWEEP_TRIALS),
              requested: format.count(requested),
          })
        : null;
}

export function fundedSweepPlan(request: FundedSweepRequest): null | Plan {
    return (
        findFirm(request.firmId)?.findPlanBySerial(request.planSerial) ?? null
    );
}

export function fundedSweepSimInputs(
    plan: Plan,
    request: FundedSweepRequest,
): SimInputs {
    const resolvedPlan = withPlanOptIns(plan, request.optIns);
    return applyEnginePolicy(resolvedPlan, request.policy, {
        ...request.base,
        evalDayPolicy:
            request.evalLadder === null
                ? undefined
                : dayPolicySchema.parse(request.evalLadder),
        plan: resolvedPlan,
    });
}

export function isEveryCandidateLosing(
    rows: readonly FundedSweepRow[],
    sort: FundedSortKey,
): boolean {
    return rows.every(
        ({ out }) =>
            (sort === FundedSortKey.Cycle
                ? out.expectedNet
                : out.expectedMonthlyNet) < 0,
    );
}

function fundedSortValuesOf(
    { candidate, out }: FundedSweepRow,
    trials: number,
): readonly (number | undefined)[] {
    return [
        candidate.label.kind === FundedCandidateLabelKind.Flat
            ? candidate.label.dollars
            : undefined,
        out.expectedNet,
        out.expectedHorizonCredit,
        out.expectedMonthlyNet,
        out.expectedMonthlyRealizedNet,
        out.fundedBustProbability,
        survivorCount(out, trials),
    ];
}
