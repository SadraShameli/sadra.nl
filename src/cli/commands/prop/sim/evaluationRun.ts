import type { ArgsDef } from 'citty';

import { ENGINE_TEXT } from '~/cli/commands/prop/engineText';
import { isFlagExplicit } from '~/cli/commands/prop/replayFlags';
import { formatDaysToPass, hasEvalPass } from '~/cli/commands/prop/shared';
import {
    type AccountState,
    DrawdownKind,
    type Plan,
    type ReplaySimInputs,
    serializePlanId,
    type SimOutputs,
    simulate,
    simulateFromState,
    TradingPhase,
} from '~/lib/prop-calculator';
import { type SignalShares } from '~/lib/prop-calculator/replay';
import { shareOfTrialsText } from '~/lib/prop-calculator/simulator';
import {
    binomialStandardError,
    type Estimate,
} from '~/lib/prop-calculator/stats';

import { moneyText } from './evalStart';

export interface EvaluationAnswer {
    readonly daysToPass: null | {
        readonly p5: number;
        readonly p50: number;
        readonly p95: number;
    };
    readonly lose: Estimate;
    readonly outOfDays: Estimate;
    readonly pass: Estimate;
    readonly plan: string;
    readonly seed: number;
    readonly signals: null | SignalShares;
    readonly start: EvaluationStart;
    readonly trials: number;
}

export type EvaluationOutputs = Pick<
    SimOutputs,
    | 'bustProbability'
    | 'daysToPassP5'
    | 'daysToPassP50'
    | 'daysToPassP95'
    | 'evalPassProbability'
    | 'netValues'
    | 'timeoutProbability'
>;

export type SummaryRow = readonly [label: string, value: string];

interface EvaluationRows {
    readonly bust: SummaryRow;
    readonly days: readonly SummaryRow[];
    readonly pass: SummaryRow;
    readonly timeout: SummaryRow;
}

interface EvaluationStart {
    readonly balance: number;
    readonly bestDayProfit: null | number;
    readonly daysLeft: number;
    readonly floor: number;
    readonly highestBalance: null | number;
    readonly isFloorLocked: boolean;
    readonly target: number;
    readonly tradingDays: number;
}

class EvaluationOnlyConflict extends Error {}

const WHOLE_ACCOUNT_FLAGS = [
    'accounts',
    'bankroll',
    'compound-start',
    'copy-accounts',
    'funded-room-share',
    'loss-threshold',
    'room-share',
] as const;

export const jsonArgument = {
    json: {
        default: false,
        description:
            'Print only JSON, unrounded: how the evaluation ends (pass, lose, outOfDays, as shares of the trials with their standard error), daysToPass (null when no trial passed), the state it started from (highestBalance and bestDayProfit are null where the plan has no rule that reads them) and the signals of the evaluation',
        type: 'boolean',
    },
} satisfies ArgsDef;

export function assertEvaluationOnly(
    flag: '--balance' | '--json',
    rawArguments: readonly string[],
    inputs: ReplaySimInputs,
    granularities: number,
): void {
    const refused: string[] = WHOLE_ACCOUNT_FLAGS.filter((name) =>
        isFlagExplicit(rawArguments, name),
    );
    if (granularities > 1) refused.push('path-granularity with several values');
    if ((inputs.maxAttempts ?? 1) > 1) refused.push('max-attempts above 1');
    if ((inputs.replay?.streams ?? 1) > 1) refused.push('streams above 1');
    if (refused.length > 0) {
        throw new EvaluationOnlyConflict(
            `${refused.map((name) => `--${name}`).join(', ')} cannot be combined with ${flag}, which answers for the evaluation of one account`,
        );
    }
    if (inputs.plan.isInstantFunded) {
        throw new EvaluationOnlyConflict(
            `${flag} answers for an evaluation, and ${inputs.plan.label} has none: it is funded at once`,
        );
    }
}

export function evaluationAnswer(
    inputs: ReplaySimInputs,
    out: EvaluationOutputs,
    state: AccountState,
): EvaluationAnswer {
    const { plan, replayTally, seed, trials } = inputs;
    const estimate = (value: number): Estimate => ({
        standardError: binomialStandardError(value, trials),
        value,
    });
    return {
        daysToPass: hasEvalPass(out)
            ? {
                  p5: out.daysToPassP5,
                  p50: out.daysToPassP50,
                  p95: out.daysToPassP95,
              }
            : null,
        lose: estimate(out.bustProbability),
        outOfDays: estimate(out.timeoutProbability),
        pass: estimate(out.evalPassProbability),
        plan: serializePlanId(plan.id),
        seed,
        signals: replayTally?.shares() ?? null,
        start: evaluationStartOf(plan, state, inputs.maxEvalDays),
        trials,
    };
}

export function evaluationRows(out: EvaluationOutputs): EvaluationRows {
    const shareText = (share: number): string =>
        shareOfTrialsText(ENGINE_TEXT.format, out, share);
    return {
        bust: ['bust in eval', shareText(out.bustProbability)],
        days: [
            ['days to pass (p50)', formatDaysToPass(out, out.daysToPassP50, 1)],
            ['days to pass (p95)', formatDaysToPass(out, out.daysToPassP95, 1)],
        ],
        pass: ['eval pass', shareText(out.evalPassProbability)],
        timeout: ['timeout', shareText(out.timeoutProbability)],
    };
}

export function evaluationStartLines(
    plan: Plan,
    state: AccountState,
    maxEvalDays: number,
): readonly string[] {
    const start = evaluationStartOf(plan, state, maxEvalDays);
    const parts = [
        `balance ${moneyText(start.balance)}`,
        ...(start.highestBalance === null
            ? []
            : [`highest ${moneyText(start.highestBalance)}`]),
        `floor ${moneyText(start.floor)} (${floorText(plan, state)})`,
        `${start.tradingDays} days traded`,
        ...(start.bestDayProfit === null
            ? []
            : [`best day ${moneyText(start.bestDayProfit)}`]),
    ];
    return [
        `  starts from ${parts.join(', ')}`,
        `  ${moneyText(start.balance - start.floor)} above the floor, target ${moneyText(start.target)}, ${start.daysLeft} days left; days to pass count from now`,
    ];
}

export function runEvaluation(
    inputs: ReplaySimInputs,
    start: AccountState | null,
): EvaluationOutputs {
    const evaluation =
        inputs.replay === undefined
            ? inputs
            : { ...inputs, fundedHorizonDays: 0 };
    return start === null
        ? simulate(evaluation)
        : simulateFromState({
              ...evaluation,
              start: { phase: TradingPhase.Eval, state: start },
          });
}

function evaluationStartOf(
    plan: Plan,
    state: AccountState,
    maxEvalDays: number,
): EvaluationStart {
    return {
        balance: state.balance,
        bestDayProfit:
            plan.evalConsistencyRule() === null ? null : state.bestDayProfit,
        daysLeft: plan.evalDayCap(maxEvalDays) - (state.elapsedDays ?? 0),
        floor: state.threshold,
        highestBalance:
            plan.drawdown.kind === DrawdownKind.Static
                ? null
                : state.startingBalance + state.peakIntradayProfit,
        isFloorLocked: state.thresholdLocked,
        target: state.startingBalance + plan.profitTarget,
        tradingDays: state.tradingDays,
    };
}

function floorText(plan: Plan, state: AccountState): string {
    if (plan.drawdown.kind === DrawdownKind.Static) return 'fixed';
    return state.thresholdLocked ? 'locked' : 'still trailing';
}
