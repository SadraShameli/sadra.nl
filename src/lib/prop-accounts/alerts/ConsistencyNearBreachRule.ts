import { CENTS_PER_DOLLAR, TradingPhase } from '~/lib/prop-calculator';
import {
    documentedSizingOf,
    type ReconstructedFundedOrEvalAccount,
} from '~/lib/prop-calculator/advisor';

import { type AccountAlert } from './AccountAlert';
import { type AlertContext, type MonitoredAccount } from './AlertContext';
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

export class ConsistencyNearBreachRule extends AccountAlertRule {
    readonly kind = AlertKind.ConsistencyNearBreach;

    protected evaluateAccount(
        monitored: MonitoredAccount,
        context: AlertContext,
    ): AccountAlert | null {
        const consistency = monitoredConsistencyOf(monitored);
        if (consistency === null || consistency.status.isViolated) return null;
        const { reconstructed, status } = consistency;
        const documentedWin = documentedWinningDayOf(reconstructed, context);
        if (documentedWin === null) return null;
        const warning = warningOf(reconstructed, status, documentedWin);
        return warning === null
            ? null
            : this.alertFor(monitored, AlertSeverity.Warning, warning);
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
