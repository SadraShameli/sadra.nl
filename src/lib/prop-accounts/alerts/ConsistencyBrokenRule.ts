import {
    type ConsistencyRule,
    type Plan,
    TradingPhase,
} from '~/lib/prop-calculator';
import { type ReconstructedFundedOrEvalAccount } from '~/lib/prop-calculator/advisor';

import { type AccountAlert } from './AccountAlert';
import { type MonitoredAccount } from './AlertContext';
import { AlertKind } from './AlertKind';
import { AccountAlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';
import {
    type ConsistencyFinding,
    ConsistencyFindingKind,
    consistencyRuleFields,
} from './ConsistencyFinding';
import {
    type EvaluatedConsistencyStatus,
    monitoredConsistencyOf,
} from './MonitoredConsistency';

const DOUBLE_TARGET_BEST_DAY_MULTIPLE = 2;

export class ConsistencyBrokenRule extends AccountAlertRule {
    readonly kind = AlertKind.ConsistencyBroken;

    protected evaluateAccount(
        monitored: MonitoredAccount,
    ): AccountAlert | null {
        const consistency = monitoredConsistencyOf(monitored);
        return consistency?.status.isViolated === true
            ? this.alertFor(
                  monitored,
                  AlertSeverity.Critical,
                  violationOf(consistency.reconstructed, consistency.status),
              )
            : null;
    }
}

function doubledTargetOf(
    plan: Plan,
    status: EvaluatedConsistencyStatus,
): ConsistencyFinding {
    const doubledBestDay =
        DOUBLE_TARGET_BEST_DAY_MULTIPLE * status.bestDayProfit;
    const required = Math.max(plan.profitTarget, doubledBestDay);
    const finding = {
        more: Math.max(0, required - status.totalProfit),
        required,
        rule: consistencyRuleFields(status.rule),
    };
    return plan.profitTarget > doubledBestDay
        ? { ...finding, kind: ConsistencyFindingKind.ViolatedEvalAtTarget }
        : {
              ...finding,
              bestDay: status.bestDayProfit,
              kind: ConsistencyFindingKind.ViolatedEvalAboveDoubleBestDay,
          };
}

function moreCycleProfitNeeded(
    rule: ConsistencyRule,
    bestDayProfit: number,
    totalProfit: number,
): number {
    if (rule.maxBestDayShare >= 1) return 0;
    const required = bestDayProfit / rule.maxBestDayShare;
    return Math.max(0, required - totalProfit);
}

function violationOf(
    account: ReconstructedFundedOrEvalAccount,
    status: EvaluatedConsistencyStatus,
): ConsistencyFinding {
    const needed = moreCycleProfitNeeded(
        status.rule,
        status.bestDayProfit,
        status.totalProfit,
    );
    const rule = consistencyRuleFields(status.rule);
    switch (account.kind) {
        case TradingPhase.Eval: {
            return status.doublesTarget
                ? doubledTargetOf(account.plan, status)
                : { kind: ConsistencyFindingKind.ViolatedEval, needed, rule };
        }
        case TradingPhase.Funded: {
            return {
                kind: ConsistencyFindingKind.ViolatedFunded,
                needed,
                rule,
            };
        }
    }
}
