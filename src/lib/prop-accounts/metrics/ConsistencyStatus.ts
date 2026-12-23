import {
    type ConsistencyRule,
    ConsistencyViolationEffect,
    type Plan,
} from '~/lib/prop-calculator';

export enum ConsistencyStatusKind {
    Evaluated = 'evaluated',
    NoRule = 'no-rule',
    NotEvaluated = 'not-evaluated',
}

export type ConsistencyStatus =
    | {
          readonly bestDayProfit: number;
          readonly doublesTarget: boolean;
          readonly isViolated: boolean;
          readonly kind: ConsistencyStatusKind.Evaluated;
          readonly rule: ConsistencyRule;
          readonly totalProfit: number;
      }
    | { readonly kind: ConsistencyStatusKind.NoRule }
    | {
          readonly kind: ConsistencyStatusKind.NotEvaluated;
          readonly rule: ConsistencyRule;
      };

export function consistencyStatusOf(
    rule: ConsistencyRule | null,
    bestDayProfit: number | undefined,
    totalProfit: number,
): ConsistencyStatus {
    if (rule === null) return { kind: ConsistencyStatusKind.NoRule };
    if (bestDayProfit === undefined) {
        return { kind: ConsistencyStatusKind.NotEvaluated, rule };
    }
    return {
        bestDayProfit,
        doublesTarget:
            rule.violationEffect === ConsistencyViolationEffect.DoubleTarget,
        isViolated: rule.isViolated(bestDayProfit, totalProfit),
        kind: ConsistencyStatusKind.Evaluated,
        rule,
        totalProfit,
    };
}

export function evalConsistencyStatus(
    plan: Plan,
    evalBestDayProfit: number | undefined,
    totalProfit: number,
): ConsistencyStatus {
    return consistencyStatusOf(
        plan.evalConsistencyRule(),
        evalBestDayProfit,
        totalProfit,
    );
}

export function fundedConsistencyStatus(
    plan: Plan,
    payoutsIssued: number,
    cycleBestDayProfit: number | undefined,
    cycleProfit: number,
): ConsistencyStatus {
    return consistencyStatusOf(
        plan.fundedConsistencyRule(payoutsIssued),
        cycleBestDayProfit,
        cycleProfit,
    );
}
