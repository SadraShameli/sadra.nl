import { describe, expect, it } from 'vitest';

import { AlertActionTarget } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/alertAction';
import { groupAlertsByKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/AlertGroups';
import { firstGroupsOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/AlertsCenter';
import { type OverviewAlert } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { AlertKind, alertKindLabel, AlertSeverity } from '~/lib/prop-accounts';
import { routes } from '~/lib/site/routes';

import { ACCOUNTS_TEXT } from '../../../../../stubs/accountsText';

function accountAlert(
    kind: AlertKind,
    severity: AlertSeverity,
    accountId: string,
    disclosures: readonly string[] = [],
): OverviewAlert {
    return {
        action: {
            href: routes.propCalculator.accounts.review,
            target: AlertActionTarget.Balance,
        },
        disclosures,
        href: routes.propCalculator.accounts.detail(accountId),
        key: `${kind}-${accountId}`,
        kind,
        kindLabel: alertKindLabel(ACCOUNTS_TEXT, kind),
        message: `${accountId} needs attention`,
        severity,
        subjectLabel: accountId,
    };
}

describe('groupAlertsByKind', () => {
    it('collapses every account of one kind into a single group', () => {
        const groups = groupAlertsByKind([
            accountAlert(AlertKind.StaleSnapshot, AlertSeverity.Warning, 'a'),
            accountAlert(AlertKind.StaleSnapshot, AlertSeverity.Warning, 'b'),
            accountAlert(AlertKind.StaleSnapshot, AlertSeverity.Warning, 'c'),
        ]);
        expect(groups).toHaveLength(1);
        expect(groups[0]?.alerts.map((alert) => alert.subjectLabel)).toEqual([
            'a',
            'b',
            'c',
        ]);
    });

    it('orders groups by their worst severity and lists each disclosure once', () => {
        const groups = groupAlertsByKind([
            accountAlert(AlertKind.StaleSnapshot, AlertSeverity.Info, 'a', [
                'shared',
            ]),
            accountAlert(AlertKind.NearFloor, AlertSeverity.Warning, 'b'),
            accountAlert(AlertKind.StaleSnapshot, AlertSeverity.Critical, 'c', [
                'shared',
            ]),
        ]);
        expect(groups.map((group) => group.kind)).toEqual([
            AlertKind.StaleSnapshot,
            AlertKind.NearFloor,
        ]);
        expect(groups[0]?.severity).toBe(AlertSeverity.Critical);
        expect(groups[0]?.disclosures).toEqual(['shared']);
    });
});

describe('firstGroupsOf', () => {
    const warnings = [
        AlertKind.StaleSnapshot,
        AlertKind.NearFloor,
        AlertKind.PlanRulesChanged,
        AlertKind.TierChange,
        AlertKind.PayoutCountMismatch,
    ].map((kind) => accountAlert(kind, AlertSeverity.Warning, 'a'));

    it('shows four kinds of alert at first', () => {
        expect(firstGroupsOf(groupAlertsByKind(warnings))).toHaveLength(4);
    });

    it('never folds an urgent alert or a payout that is ready', () => {
        const urgent = [
            AlertKind.ConsistencyBroken,
            AlertKind.IdleSessionLimit,
            AlertKind.CooldownActive,
            AlertKind.EvalDayCapNear,
            AlertKind.LargeDayLoss,
        ].map((kind) => accountAlert(kind, AlertSeverity.Critical, 'a'));
        const ready = accountAlert(
            AlertKind.PayoutEligible,
            AlertSeverity.Info,
            'a',
        );
        const kinds = firstGroupsOf(
            groupAlertsByKind([...warnings, ready, ...urgent]),
        ).map(({ kind }) => kind);
        expect(kinds).toEqual([
            ...urgent.map(({ kind }) => kind),
            AlertKind.PayoutEligible,
        ]);
    });
});
