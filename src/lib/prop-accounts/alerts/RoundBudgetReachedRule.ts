import {
    accountsMessage,
    CentsDisplay,
    centsPart,
    RoundStatus,
    usdCents,
} from '~/lib/prop-accounts/core';

import { type AccountAlert, AlertSubjectKind } from './AccountAlert';
import { type AlertContext, type AlertRoundRow } from './AlertContext';
import { AlertKind } from './AlertKind';
import { AlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';

export class RoundBudgetReachedRule extends AlertRule {
    readonly kind = AlertKind.RoundBudgetReached;

    evaluate(context: AlertContext): readonly AccountAlert[] {
        return context.rounds.flatMap((round) => {
            if (!hasReachedBudget(round)) return [];
            return {
                disclosures: [],
                kind: this.kind,
                message: accountsMessage('alerts.roundBudgetReached', {
                    budget: centsPart(
                        usdCents(round.budget.budgetCents ?? 0),
                        CentsDisplay.Always,
                    ),
                    round: round.label,
                    spent: centsPart(
                        usdCents(round.budget.spentCents),
                        CentsDisplay.Always,
                    ),
                }),
                severity: AlertSeverity.Info,
                subject: {
                    accountIds: [],
                    kind: AlertSubjectKind.Portfolio,
                },
            };
        });
    }
}

function hasReachedBudget(round: AlertRoundRow): boolean {
    return round.status === RoundStatus.Open && round.budget.isSpent;
}
