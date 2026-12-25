import { describe, expect, it } from 'vitest';

import {
    alertActionOf,
    AlertActionTarget,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/alertAction';
import {
    type AccountAlert,
    AlertKind,
    AlertSeverity,
    AlertSubjectKind,
} from '~/lib/prop-accounts';
import { accountsMessage } from '~/lib/prop-accounts/core';
import { routes } from '~/lib/site/routes';

const { accounts } = routes.propCalculator;

const ONE_ACCOUNT: AccountAlert['subject'] = {
    accountId: 'alpha',
    kind: AlertSubjectKind.Account,
    label: 'Alpha',
};

function alertOf(
    kind: AlertKind,
    subject: AccountAlert['subject'] = ONE_ACCOUNT,
): AccountAlert {
    return {
        disclosures: [],
        kind,
        message: accountsMessage('alerts.planRulesChanged', {
            account: 'alpha',
        }),
        severity: AlertSeverity.Warning,
        subject,
    };
}

describe('alertActionOf', () => {
    it.each(Object.values(AlertKind))(
        'gives the alert %s a page inside the accounts to solve it on',
        (kind) => {
            expect(alertActionOf(alertOf(kind)).href).toContain(accounts.index);
        },
    );

    it.each([
        [AlertKind.StaleSnapshot, accounts.review],
        [AlertKind.NearFloor, accounts.detail('alpha')],
        [AlertKind.ConsistencyBroken, `${accounts.detail('alpha')}?tab=rules`],
        [AlertKind.UnresolvablePlan, accounts.edit('alpha')],
        [AlertKind.CapacityExceeded, accounts.rulebook],
        [AlertKind.FirmPayoutTotalMismatch, accounts.ledger],
    ])('sends %s to %s', (kind, href) => {
        expect(alertActionOf(alertOf(kind)).href).toBe(href);
    });

    it('never links to an account when the alert is about all accounts', () => {
        expect(
            alertActionOf(
                alertOf(AlertKind.LargeDayLoss, {
                    accountIds: ['alpha', 'bravo'],
                    kind: AlertSubjectKind.Portfolio,
                }),
            ),
        ).toEqual({
            href: accounts.ledger,
            target: AlertActionTarget.Ledger,
        });
    });
});
