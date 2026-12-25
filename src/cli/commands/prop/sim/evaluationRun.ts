import type { ArgsDef } from 'citty';

import { ENGINE_TEXT } from '~/cli/commands/prop/engineText';
import { isFlagExplicit } from '~/cli/commands/prop/replayFlags';
import { formatDaysToPass, hasEvalPass } from '~/cli/commands/prop/shared';
import { simulatedShareError, unseenShareBound } from '~/lib/format';
import {
    DrawdownKind,
    type Plan,
    remainingEvalSessions,
    type ReplaySimInputs,
    serializePlanId,
    type SimOutputs,
    simulate,
    simulateFromState,
    TradingPhase,
} from '~/lib/prop-calculator';
import { type SignalShares } from '~/lib/prop-calculator/replay';
import { shareOfTrialsText } from '~/lib/prop-calculator/simulator';
import { binomialStandardError } from '~/lib/prop-calculator/stats';

import { type EvalStart, freshEvalStart, moneyText } from './evalStart';

enum ShareBoundSide {
    Over = 'over',
    Under = 'under',
}

export interface EvaluationAnswer {
    readonly daysToPass: null | {
        readonly p5: number;
        readonly p50: number;
        readonly p95: number;
    };
    readonly lose: EvaluationShare;
    readonly outOfDays: EvaluationShare;
    readonly pass: EvaluationShare;
    readonly plan: string;
    readonly rules: EvaluationRules;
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

interface EvaluationRules {
    readonly drawdown: DrawdownKind;
    readonly hasConsistencyRule: boolean;
    readonly maxConsecutiveIdleDays: null | number;
    readonly maxEvalTradingDays: null | number;
    readonly minTradingDays: number;
}

interface EvaluationShare {
    readonly bound: null | {
        readonly share: number;
        readonly side: ShareBoundSide;
    };
    readonly standardError: null | number;
    readonly value: number;
}

interface EvaluationStart {
    readonly balance: number;
    readonly balanceToPass: number;
    readonly bestDayProfit: null | number;
    readonly daysLeft: number;
    readonly elapsedDays: number;
    readonly floor: number;
    readonly highestBalance: null | number;
    readonly idleDays: null | number;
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
            'Print only JSON, unrounded: how the evaluation ends (pass, lose, outOfDays, as shares of the trials with their standard error, or with the bound the trials allow when none or all of them ended so), daysToPass (null when no trial passed), the rules of the plan that say which figures a state needs, the state it started from (null for a figure that was not given) and the signals of the evaluation',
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
    start: EvalStart | null,
): EvaluationAnswer {
    const { maxEvalDays, plan, replayTally, seed, trials } = inputs;
    return {
        daysToPass: hasEvalPass(out)
            ? {
                  p5: out.daysToPassP5,
                  p50: out.daysToPassP50,
                  p95: out.daysToPassP95,
              }
            : null,
        lose: shareOf(out.bustProbability, trials),
        outOfDays: shareOf(out.timeoutProbability, trials),
        pass: shareOf(out.evalPassProbability, trials),
        plan: serializePlanId(plan.id),
        rules: evaluationRulesOf(plan),
        seed,
        signals: replayTally?.shares() ?? null,
        start: evaluationStartOf(
            plan,
            start ?? freshEvalStart(plan),
            maxEvalDays,
        ),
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
    evalStart: EvalStart,
    maxEvalDays: number,
): readonly string[] {
    const start = evaluationStartOf(plan, evalStart, maxEvalDays);
    const parts = [
        `balance ${moneyText(start.balance)}`,
        ...(start.highestBalance === null
            ? []
            : [`highest ${moneyText(start.highestBalance)}`]),
        `floor ${moneyText(start.floor)} (${floorText(plan, start)})`,
        `${start.tradingDays} days traded in ${start.elapsedDays} sessions`,
        ...(start.idleDays === null
            ? []
            : [`${start.idleDays} idle days in a row`]),
        ...(start.bestDayProfit === null
            ? []
            : [`best day ${moneyText(start.bestDayProfit)}`]),
    ];
    const needed =
        start.balanceToPass > start.target
            ? `, ${moneyText(start.balanceToPass)} needed with this best day`
            : '';
    return [
        `  starts from ${parts.join(', ')}`,
        `  ${moneyText(start.balance - start.floor)} above the floor, target ${moneyText(start.target)}${needed}, ${start.daysLeft} days left; days to pass count from now`,
    ];
}

export function runEvaluation(
    inputs: ReplaySimInputs,
    start: EvalStart | null,
): EvaluationOutputs {
    const evaluation =
        inputs.replay === undefined
            ? inputs
            : { ...inputs, fundedHorizonDays: 0 };
    return start === null
        ? simulate(evaluation)
        : simulateFromState({
              ...evaluation,
              start: { phase: TradingPhase.Eval, state: start.state },
          });
}

function boundOf(value: number, trials: number): EvaluationShare['bound'] {
    if (value > 0 && value < 1) return null;
    const points = unseenShareBound(trials);
    return value <= 0
        ? { share: points / 100, side: ShareBoundSide.Under }
        : { share: (100 - points) / 100, side: ShareBoundSide.Over };
}

function evaluationRulesOf(plan: Plan): EvaluationRules {
    return {
        drawdown: plan.drawdown.kind,
        hasConsistencyRule: plan.evalConsistencyRule() !== null,
        maxConsecutiveIdleDays: plan.maxConsecutiveIdleDaysFor(
            TradingPhase.Eval,
        ),
        maxEvalTradingDays: plan.maxEvalTradingDays,
        minTradingDays: plan.minTradingDays,
    };
}

function evaluationStartOf(
    plan: Plan,
    { figures, state }: EvalStart,
    maxEvalDays: number,
): EvaluationStart {
    return {
        balance: figures.balance,
        balanceToPass:
            plan.accountSize + plan.evalProfitToPass(state.bestDayProfit),
        bestDayProfit: figures.bestDay,
        daysLeft: remainingEvalSessions(plan, state, maxEvalDays),
        elapsedDays: figures.elapsedDays,
        floor: state.threshold,
        highestBalance: figures.highest,
        idleDays: figures.idleDays,
        isFloorLocked: state.thresholdLocked,
        target: plan.accountSize + plan.profitTarget,
        tradingDays: figures.tradingDays,
    };
}

function floorText(plan: Plan, start: EvaluationStart): string {
    if (plan.drawdown.kind === DrawdownKind.Static) return 'fixed';
    return start.isFloorLocked ? 'locked' : 'still trailing';
}

function shareOf(value: number, trials: number): EvaluationShare {
    return {
        bound: boundOf(value, trials),
        standardError: simulatedShareError(
            value,
            binomialStandardError(value, trials),
        ),
        value,
    };
}
