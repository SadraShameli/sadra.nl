import { describe, expect, it } from 'vitest';

import { formatDisplayDate } from '~/lib/format';
import {
    AlertDisclosure,
    AlertKind,
    AlertSeverity,
    AlertSubjectKind,
    StaleSnapshotRule,
} from '~/lib/prop-accounts/alerts';
import {
    AccountStage,
    accountStageLabel,
    AccountStatus,
} from '~/lib/prop-accounts/core';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';

import { ACCOUNTS_TEXT } from '../../../../stubs/accountsText';
import {
    accountFor,
    alertsOf,
    ANY_EVAL_PLAN,
    FRIDAY,
    ledgerOnlyAccountFor,
    MONDAY,
    SATURDAY,
    snapshotFor,
    SUNDAY,
    TUESDAY,
    WEDNESDAY,
} from './alertFixtures';

const rule = new StaleSnapshotRule();

function alertsFor(
    stage: AccountStage,
    asOf: null | string,
    today = WEDNESDAY,
    rulebook = DEFAULT_RULEBOOK,
) {
    const account = accountFor(ANY_EVAL_PLAN, { stage });
    const snapshots = asOf === null ? [] : [snapshotFor(account, { asOf })];
    return {
        account,
        alerts: alertsOf(rule, {
            accounts: [account],
            rulebook,
            snapshots,
            today,
        }),
    };
}

describe('StaleSnapshotRule', () => {
    it.each([AccountStage.Eval, AccountStage.Live])(
        'a %s snapshot from the last session is fresh',
        (stage) => {
            expect(alertsFor(stage, TUESDAY).alerts).toEqual([]);
            expect(alertsFor(stage, WEDNESDAY).alerts).toEqual([]);
        },
    );

    it.each([AccountStage.Eval, AccountStage.Live])(
        'a %s snapshot that predates the last session fires',
        (stage) => {
            const { account, alerts } = alertsFor(stage, MONDAY);
            expect(alerts).toHaveLength(1);
            const [alert] = alerts;
            expect(alert?.kind).toBe(AlertKind.StaleSnapshot);
            expect(alert?.severity).toBe(AlertSeverity.Warning);
            expect(alert?.subject).toEqual({
                accountId: account.id,
                kind: AlertSubjectKind.Account,
                label: account.label,
            });
            expect(alert?.message).toContain(formatDisplayDate(MONDAY));
            expect(alert?.message).toContain(formatDisplayDate(TUESDAY));
            expect(alert?.message).toContain(
                `this ${accountStageLabel(ACCOUNTS_TEXT, stage).toLowerCase()} account`,
            );
            expect(alert?.message).not.toContain(`this ${stage}-account`);
            expect(alert?.disclosures).toEqual([
                AlertDisclosure.NoHolidayCalendar,
            ]);
        },
    );

    it('skips the weekend: a Friday eval snapshot is fresh on Monday', () => {
        expect(alertsFor(AccountStage.Eval, FRIDAY, MONDAY).alerts).toEqual([]);
    });

    it.each([AccountStage.Eval, AccountStage.Live])(
        'a weekend-dated %s snapshot fires once a session has elapsed since the preceding Friday',
        (stage) => {
            expect(alertsFor(stage, SATURDAY, MONDAY).alerts).toEqual([]);
            expect(alertsFor(stage, SUNDAY, MONDAY).alerts).toEqual([]);
            expect(alertsFor(stage, SATURDAY, TUESDAY).alerts).toHaveLength(1);
            expect(alertsFor(stage, SUNDAY, TUESDAY).alerts).toHaveLength(1);
        },
    );

    it('a funded snapshot is stale only after the rulebook stale days', () => {
        expect(alertsFor(AccountStage.Funded, MONDAY).alerts).toEqual([]);
        expect(alertsFor(AccountStage.Funded, '2026-09-16').alerts).toEqual([]);
        const { alerts } = alertsFor(AccountStage.Funded, '2026-09-15');
        expect(alerts).toHaveLength(1);
        expect(alerts[0]?.message).toContain('8 days');
        expect(alerts[0]?.message).toContain('the limit is 7');
        expect(alerts[0]?.disclosures).toEqual([]);
    });

    it('reads the funded stale days from the rulebook', () => {
        const rulebook = {
            ...DEFAULT_RULEBOOK,
            review: { ...DEFAULT_RULEBOOK.review, fundedStaleDays: 3 },
        };
        expect(
            alertsFor(AccountStage.Funded, '2026-09-20', WEDNESDAY, rulebook)
                .alerts,
        ).toEqual([]);
        expect(
            alertsFor(AccountStage.Funded, '2026-09-19', WEDNESDAY, rulebook)
                .alerts,
        ).toHaveLength(1);
    });

    it.each(Object.values(AccountStage))(
        'a %s account without any snapshot fires',
        (stage) => {
            const { alerts } = alertsFor(stage, null);
            expect(alerts).toHaveLength(1);
            expect(alerts[0]?.message).toContain(
                'account has no balance yet. Enter it',
            );
            expect(alerts[0]?.message).toContain(
                `This ${accountStageLabel(ACCOUNTS_TEXT, stage).toLowerCase()} account`,
            );
        },
    );

    it('names the stage by its label, never by the raw stage value', () => {
        expect(alertsFor(AccountStage.Eval, null).alerts[0]?.message).toBe(
            'This eval account has no balance yet. Enter it',
        );
        const stale = alertsFor(AccountStage.Eval, MONDAY).alerts[0]?.message;
        expect(stale).toContain('this eval account');
        expect(stale).not.toContain('this eval-account');
        expect(
            alertsFor(AccountStage.Live, MONDAY).alerts[0]?.message,
        ).toContain('this live account');
    });

    it('never asks a ledger-only account for a snapshot, since its balances are optional and never valued', () => {
        const account = ledgerOnlyAccountFor(ANY_EVAL_PLAN, {
            stage: AccountStage.Eval,
        });
        expect(alertsOf(rule, { accounts: [account] })).toEqual([]);
        expect(
            alertsOf(rule, {
                accounts: [account],
                snapshots: [snapshotFor(account, { asOf: '2026-08-01' })],
            }),
        ).toEqual([]);
    });

    it('ignores accounts that are not active', () => {
        const account = accountFor(ANY_EVAL_PLAN, {
            status: AccountStatus.Busted,
        });
        expect(
            alertsOf(rule, {
                accounts: [account],
                snapshots: [snapshotFor(account, { asOf: FRIDAY })],
            }),
        ).toEqual([]);
    });
});
