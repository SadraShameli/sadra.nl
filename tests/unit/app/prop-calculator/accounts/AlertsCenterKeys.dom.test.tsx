import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { alertSubjectView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import { alertActionOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/alertAction';
import { AlertsCenter } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/AlertsCenter';
import { type OverviewAlert } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import {
    type AccountAlert,
    accountsMessage,
    AlertKind,
    alertKindLabel,
    alertMessage,
    AlertSeverity,
    AlertSubjectKind,
} from '~/lib/prop-accounts';

import { ACCOUNTS_TEXT } from '../../../../stubs/accountsText';
import { ENGINE_TEXT } from '../../../../stubs/engineText';

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/accounts',
    useRouter: () => ({ replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

function openButtonsFor(
    container: HTMLElement,
    root: Root,
    accountIds: readonly string[],
): readonly HTMLAnchorElement[] {
    act(() => {
        root.render(
            <AlertsCenter
                alerts={accountIds.map((id) =>
                    overviewAlertOf(readyPayoutAlert(id)),
                )}
            />,
        );
    });
    return [...container.querySelectorAll('a')].filter(
        ({ textContent }) => textContent === 'Open account',
    );
}

function overviewAlertOf(alert: AccountAlert): OverviewAlert {
    const subject = alertSubjectView(ACCOUNTS_TEXT, alert);
    return {
        action: alertActionOf(alert),
        disclosures: [],
        href: null,
        key: subject.key,
        kind: alert.kind,
        kindLabel: alertKindLabel(ACCOUNTS_TEXT, alert.kind),
        message: alertMessage(ACCOUNTS_TEXT, ENGINE_TEXT, alert),
        severity: alert.severity,
        subjectLabel: null,
    };
}

function portfolioAlert(
    accountIds: readonly string[],
    message: string,
): AccountAlert {
    return {
        disclosures: [],
        kind: AlertKind.LargeDayLoss,
        message: accountsMessage('alerts.unresolvablePlan', {
            problem: message,
        }),
        severity: AlertSeverity.Warning,
        subject: { accountIds, kind: AlertSubjectKind.Portfolio },
    };
}

function readyPayoutAlert(accountId: string): AccountAlert {
    return {
        disclosures: [],
        kind: AlertKind.PayoutEligible,
        message: accountsMessage('alerts.payoutEligible.plain', {
            amount: '$1,000',
        }),
        severity: AlertSeverity.Info,
        subject: {
            accountId,
            kind: AlertSubjectKind.Account,
            label: accountId,
        },
    };
}

describe('AlertsCenter keys (PT-69b)', () => {
    let container: HTMLElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it('renders two same-kind portfolio alerts without a duplicate React key', () => {
        const errors = vi.spyOn(console, 'error').mockImplementation(vi.fn());
        const alerts = [
            portfolioAlert(['alpha', 'bravo'], 'first day loss'),
            portfolioAlert(['alpha', 'bravo'], 'second day loss'),
            portfolioAlert(['charlie'], 'third day loss'),
        ].map((alert) => overviewAlertOf(alert));
        act(() => {
            root.render(<AlertsCenter alerts={alerts} />);
        });
        expect(
            container.querySelectorAll(':scope [data-slot="step-row"]'),
        ).toHaveLength(1);
        expect(
            container.querySelectorAll(':scope [data-slot="step-row"] li'),
        ).toHaveLength(3);
        expect(container.textContent).not.toContain('Portfolio');
        expect(new Set(alerts.map((alert) => alert.key)).size).toBe(3);
        const duplicateKeyWarnings = errors.mock.calls.filter((call) =>
            String(call[0]).includes('same key'),
        );
        expect(duplicateKeyWarnings).toHaveLength(0);
    });

    it('leaves the button out when the accounts of an alert each have their own page', () => {
        expect(openButtonsFor(container, root, ['alpha'])).toHaveLength(1);
        expect(
            openButtonsFor(container, root, ['alpha', 'bravo']),
        ).toHaveLength(0);
    });
});
