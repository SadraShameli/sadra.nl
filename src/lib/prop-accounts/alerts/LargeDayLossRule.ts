import {
    accountsMessage,
    type AccountsPart,
    centsPart,
    compareText,
    datePart,
    hasUnreadablePersonalRules,
    joinedParts,
    percentPart,
} from '~/lib/prop-accounts/core';
import {
    AccountStateKind,
    AccountStateUnavailableKind,
    type DayLoss,
    type DayLossAccount,
    dayLossBasisNotes,
    dayLossBreakdown,
    type DayLossShare,
    dayLossShareOf,
} from '~/lib/prop-accounts/metrics';
import { addIsoDays } from '~/lib/prop-calculator';

import { type AccountAlert, AlertSubjectKind } from './AccountAlert';
import {
    type AlertContext,
    isActive,
    isModeledMonitored,
    personalPolicyIn,
    personalRulebookOf,
} from './AlertContext';
import { AlertKind } from './AlertKind';
import { AlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';

export const LARGE_DAY_LOSS_WINDOW_DAYS = 7;

export class LargeDayLossRule extends AlertRule {
    readonly kind = AlertKind.LargeDayLoss;

    private alertOf(
        day: DayLoss,
        severity: AlertSeverity,
        message: AccountsPart,
    ): AccountAlert {
        return {
            disclosures: [],
            kind: this.kind,
            message: withNotes(day, message),
            severity,
            subject: {
                accountIds: day.entries.map((entry) => entry.accountId),
                kind: AlertSubjectKind.Portfolio,
            },
        };
    }

    private uncheckedAlertOf(
        recent: readonly DayLoss[],
        fraction: number,
    ): readonly AccountAlert[] {
        const worst = recent
            .filter((day) => day.share === null)
            .reduce<DayLoss | null>(
                (current, day) =>
                    current === null || day.lossCents > current.lossCents
                        ? day
                        : current,
                null,
            );
        if (worst === null) return [];
        const message = accountsMessage('alerts.largeDayLoss.noBankroll', {
            ...lossValuesOf(worst),
            limit: percentPart(fraction),
        });
        return [this.alertOf(worst, AlertSeverity.Info, message)];
    }

    evaluate(context: AlertContext): readonly AccountAlert[] {
        const fraction = context.rulebook.alerts.dayLossBankrollFraction;
        if (fraction === null) return [];
        const windowStart = addIsoDays(
            context.today,
            -LARGE_DAY_LOSS_WINDOW_DAYS,
        );
        const recent = dayLossShareOfContext(context).days.filter(
            (day) => compareText(day.date, windowStart) >= 0,
        );
        const flagged = recent.filter(
            (day) => day.share !== null && day.share > fraction,
        );
        const worst = flagged.reduce<DayLoss | null>(
            (current, day) =>
                current === null || (day.share ?? 0) > (current.share ?? 0)
                    ? day
                    : current,
            null,
        );
        if (worst === null) return this.uncheckedAlertOf(recent, fraction);
        const message = accountsMessage('alerts.largeDayLoss.aboveLimit', {
            ...lossValuesOf(worst),
            limit: percentPart(fraction),
            repeated: flagged.length > 1 ? flagged.length : 'none',
            share: percentPart(worst.share ?? 0),
        });
        return [this.alertOf(worst, AlertSeverity.Warning, message)];
    }
}

export function dayLossShareOfContext(context: AlertContext): DayLossShare {
    return dayLossShareOf({
        accounts: context.accounts
            .filter(
                (monitored) =>
                    isModeledMonitored(monitored) && isActive(monitored),
            )
            .map((monitored): DayLossAccount => ({
                accountId: monitored.account.id,
                events: monitored.events,
                isPersonalCushionUnknown: hasUnreadablePersonalRules(
                    monitored.account,
                ),
                paidPayouts: monitored.payouts,
                personalRulebook: personalRulebookOf(
                    context.rulebook,
                    personalPolicyIn(context, monitored.account.id),
                ),
                state: monitored.accountState ?? {
                    kind: AccountStateKind.Unavailable,
                    reason: {
                        kind: AccountStateUnavailableKind.NoSnapshot,
                    },
                },
            })),
        availableBankrollCents: context.availableBankrollCents,
        evalValueLossDollars: context.evalValueLossDollars,
    });
}

function lossValuesOf(day: DayLoss) {
    return {
        breakdown: dayLossBreakdown(day),
        date: datePart(day.date),
        loss: centsPart(day.lossCents),
    };
}

function withNotes(day: DayLoss, message: AccountsPart): AccountsPart {
    return joinedParts([message, ...dayLossBasisNotes(day)], '; ');
}
