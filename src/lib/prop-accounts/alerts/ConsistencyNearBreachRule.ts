import {
    AccountStateKind,
    type ConsistencyStatus,
    ConsistencyStatusKind,
    evalConsistencyStatus,
    fundedConsistencyStatus,
} from '~/lib/prop-accounts/metrics';
import {
    CENTS_PER_DOLLAR,
    type ConsistencyRule,
    type Plan,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    documentedSizingOf,
    type ReconstructedAccount,
    type ReconstructedFundedOrEvalAccount,
    ReconstructedLiveKind,
} from '~/lib/prop-calculator/advisor';

import { type AccountAlert } from './AccountAlert';
import {
    type AlertContext,
    isActive,
    type MonitoredAccount,
} from './AlertContext';
import { AlertKind } from './AlertKind';
import { AccountAlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';
import {
    type ConsistencyFinding,
    ConsistencyFindingKind,
    consistencyRuleFields,
} from './ConsistencyFinding';

const DOUBLE_TARGET_BEST_DAY_MULTIPLE = 2;

type EvaluatedConsistencyStatus = Extract<
    ConsistencyStatus,
    { kind: ConsistencyStatusKind.Evaluated }
>;

export class ConsistencyNearBreachRule extends AccountAlertRule {
    readonly kind = AlertKind.ConsistencyNearBreach;

    protected evaluateAccount(
        monitored: MonitoredAccount,
        context: AlertContext,
    ): AccountAlert | null {
        if (!isActive(monitored)) return null;
        const state = monitored.accountState;
        if (state?.kind !== AccountStateKind.Reconstructed) return null;
        const { reconstructed } = state.latest;
        const status = consistencyStatusOf(reconstructed);
        if (
            status?.kind !== ConsistencyStatusKind.Evaluated ||
            reconstructed.kind === ReconstructedLiveKind.Live
        )
            return null;
        if (status.isViolated) {
            return this.alertFor(
                monitored,
                AlertSeverity.Critical,
                violationOf(reconstructed, status),
            );
        }
        const documentedWin = documentedWinningDayOf(reconstructed, context);
        if (documentedWin === null) return null;
        const warning = warningOf(reconstructed, status, documentedWin);
        return warning === null
            ? null
            : this.alertFor(monitored, AlertSeverity.Warning, warning);
    }
}

function consistencyStatusOf(
    account: ReconstructedAccount,
): ConsistencyStatus | null {
    switch (account.kind) {
        case ReconstructedLiveKind.Live: {
            return null;
        }
        case TradingPhase.Eval: {
            return evalConsistencyStatus(
                account.plan,
                account.state.bestDayProfit,
                account.plan.accountProfit(account.state),
            );
        }
        case TradingPhase.Funded: {
            if (account.fundedTracker === null) return null;
            const tracker = account.fundedTracker;
            const cycleProfit =
                account.state.balance - tracker.lastPayoutBalance;
            return fundedConsistencyStatus(
                account.plan,
                tracker.payoutsIssued,
                tracker.cycleBestDayProfit,
                cycleProfit,
            );
        }
    }
}

function documentedWinningDayOf(
    account: ReconstructedFundedOrEvalAccount,
    context: AlertContext,
): null | number {
    switch (account.kind) {
        case TradingPhase.Eval: {
            const { rewardMultiple, rungs } = documentedSizingOf(
                account,
                context.rulebook,
            ).sizing;
            const [firstRung] = rungs;
            return firstRung === undefined
                ? null
                : firstRung.risk * rewardMultiple;
        }
        case TradingPhase.Funded: {
            return context.rulebook.funded.takeProfitCents / CENTS_PER_DOLLAR;
        }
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

function warningOf(
    account: ReconstructedFundedOrEvalAccount,
    status: EvaluatedConsistencyStatus,
    documentedWin: number,
): ConsistencyFinding | null {
    const rule = consistencyRuleFields(status.rule);
    switch (account.kind) {
        case TradingPhase.Eval: {
            const bestDay = Math.max(status.bestDayProfit, documentedWin);
            const profitAtPass = Math.max(
                status.totalProfit + documentedWin,
                account.plan.profitTarget,
            );
            return status.rule.isViolated(bestDay, profitAtPass)
                ? {
                      bestDay,
                      kind: ConsistencyFindingKind.EvalWarning,
                      profitAtPass,
                      rule,
                      win: documentedWin,
                  }
                : null;
        }
        case TradingPhase.Funded: {
            const room = status.rule.maxDayProfitBeforeViolation(
                status.totalProfit,
            );
            return room < documentedWin
                ? {
                      kind: ConsistencyFindingKind.FundedWarning,
                      room,
                      rule,
                      win: documentedWin,
                  }
                : null;
        }
    }
}
