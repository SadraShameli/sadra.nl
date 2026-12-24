import { formatCurrency, formatPercent } from '~/lib/format';
import {
    canonicaliseLadder,
    type DayPolicy,
} from '~/lib/prop-calculator/core/DayPolicy';
import { type Plan } from '~/lib/prop-calculator/core/Plan';

import { type PhaseAssumptions, type ProjectionAssumptions } from './types';

const ROOM_RISK_TEXT = 'a risk that follows the room left';

interface ProjectionRun {
    readonly dayBudget: number;
    readonly evalDayPolicy: DayPolicy;
    readonly fundedDayPolicy: DayPolicy;
    readonly fundedRrRatio: number;
    readonly isReplay: boolean;
    readonly plan: Plan;
    readonly rrRatio: number;
    readonly winrate: number;
}

export function projectionAssumptionsOf(
    run: ProjectionRun,
): ProjectionAssumptions {
    return {
        evaluation: run.plan.isInstantFunded
            ? null
            : phaseAssumptionsOf(run.evalDayPolicy, run.rrRatio),
        funded: phaseAssumptionsOf(run.fundedDayPolicy, run.fundedRrRatio),
        horizonDays: run.dayBudget,
        winrate: run.isReplay ? null : run.winrate,
    };
}

export function projectionAssumptionsText(
    assumptions: ProjectionAssumptions,
): string {
    const { funded, horizonDays, winrate } = assumptions;
    const evaluation = assumptions.evaluation ?? funded;
    const risk = bothPhases(
        riskText(evaluation),
        riskText(funded),
        ' risk a trade',
    );
    const horizon = `over ${String(horizonDays)} trading days.`;
    if (winrate === null) {
        return `Assumes the results and trade count of your replayed trades, ${risk}, ${horizon}`;
    }
    return [
        `Assumes a ${formatPercent(winrate)} win rate`,
        bothPhases(
            `${String(evaluation.rewardRisk)}:1`,
            `${String(funded.rewardRisk)}:1`,
            ' reward to risk',
        ),
        risk,
        `up to ${bothPhases(
            String(evaluation.tradesPerDay),
            String(funded.tradesPerDay),
            evaluation.tradesPerDay === 1 ? ' trade a day' : ' trades a day',
        )}`,
        horizon,
    ].join(', ');
}

function bothPhases(evaluation: string, funded: string, unit: string): string {
    const first = `${evaluation}${evaluation === ROOM_RISK_TEXT ? '' : unit}`;
    return evaluation === funded
        ? first
        : `${first} in the evaluation and ${funded} funded`;
}

function phaseAssumptionsOf(
    policy: DayPolicy,
    rewardRisk: number,
): PhaseAssumptions {
    if (policy.computeRisk !== undefined) {
        return { rewardRisk, risks: null, tradesPerDay: policy.ladder.length };
    }
    const rungs = canonicaliseLadder(policy.ladder);
    const isFlat = rungs.every((rung) => rung === rungs[0]);
    return {
        rewardRisk,
        risks: isFlat ? rungs.slice(0, 1) : rungs,
        tradesPerDay: rungs.length,
    };
}

function riskText({ risks }: PhaseAssumptions): string {
    return risks === null
        ? ROOM_RISK_TEXT
        : risks.map((risk) => formatCurrency(risk)).join(', then ');
}
