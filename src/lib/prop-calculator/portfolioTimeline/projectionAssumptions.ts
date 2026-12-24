import {
    canonicaliseLadder,
    type DayPolicy,
} from '~/lib/prop-calculator/core/DayPolicy';
import { type Plan } from '~/lib/prop-calculator/core/Plan';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { type PhaseAssumptions, type ProjectionAssumptions } from './types';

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
    text: EngineText,
    assumptions: ProjectionAssumptions,
): string {
    const { format, t } = text;
    const { funded, horizonDays, winrate } = assumptions;
    const evaluation = assumptions.evaluation ?? funded;
    const days = format.exact(horizonDays);
    const risk = riskText(text, evaluation, funded);
    if (winrate === null) {
        return t('portfolio.assumptions.replayed', { days, risk });
    }
    return t('portfolio.assumptions.simulated', {
        days,
        rewardRisk: bothPhases(
            text,
            ratioText(text, evaluation),
            ratioText(text, funded),
            (ratio) => t('portfolio.assumptions.rewardRisk', { ratio }),
        ),
        risk,
        trades: bothPhases(
            text,
            format.exact(evaluation.tradesPerDay),
            format.exact(funded.tradesPerDay),
            () =>
                t('portfolio.assumptions.tradesPerDay', {
                    count: evaluation.tradesPerDay,
                }),
        ),
        winrate: format.percent(winrate),
    });
}

function bothPhases(
    { t }: EngineText,
    evaluation: string,
    funded: string,
    withUnit: (evaluation: string) => string,
): string {
    const first = withUnit(evaluation);
    return evaluation === funded
        ? first
        : t('portfolio.assumptions.bothPhases', { evaluation: first, funded });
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

function ratioText(
    { format }: EngineText,
    { rewardRisk }: PhaseAssumptions,
): string {
    return `${format.exact(rewardRisk)}:1`;
}

function riskAmountsText(
    { format, t }: EngineText,
    { risks }: PhaseAssumptions,
): string {
    return risks === null
        ? t('portfolio.assumptions.roomRisk')
        : risks
              .map((risk) => format.currency(risk))
              .reduce((first, second) =>
                  t('portfolio.assumptions.thenRisk', { first, second }),
              );
}

function riskText(
    text: EngineText,
    evaluation: PhaseAssumptions,
    funded: PhaseAssumptions,
): string {
    return bothPhases(
        text,
        riskAmountsText(text, evaluation),
        riskAmountsText(text, funded),
        (risk) =>
            evaluation.risks === null
                ? risk
                : text.t('portfolio.assumptions.risk', { risk }),
    );
}
