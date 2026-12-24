import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import { AccountingVisualizations } from '~/app/[locale]/(dashboard)/profile/accounting/visualizations/_components/AccountingVisualizations';
import { LedgerId } from '~/lib/accounting/core/ids';
import { LedgerMovementCategory } from '~/lib/accounting/core/LedgerMovement';
import { MutationKind } from '~/lib/accounting/core/MutationKind';
import { CredentialKind } from '~/lib/accounting/credentials/registry';
import { MutationHistoryCoverage } from '~/lib/accounting/providers/provider';
import {
    type AccountingDateRange,
    type AccountingGrouping,
    accountingPeriodRanges,
    type MutationHistory,
} from '~/lib/accounting/visualization';
import { Locale } from '~/lib/i18n/Locale';

import { withMessages } from '../../../../stubs/withMessages';

const BANK = LedgerId('1');

function activity(date: string, amount: number) {
    return {
        amount,
        count: 1,
        date,
        kind: MutationKind.MoneyReceived,
        ledgerId: BANK,
        missingAmount: 0,
    };
}

const HISTORY: MutationHistory = {
    activity: [activity('2025-01-15', 1000), activity('2025-12-20', 250)],
    canReadLedgerMovements: true,
    coverage: MutationHistoryCoverage.AllMutations,
    ledgerNames: [{ code: '8000', id: BANK, name: 'Omzet' }],
};

function ledgerReport({
    grouping,
    range,
}: {
    grouping?: AccountingGrouping;
    range: AccountingDateRange;
}) {
    const ranges =
        grouping === undefined
            ? [range]
            : accountingPeriodRanges(range, grouping);
    return ranges.map((period, index) => ({
        ...period,
        movements:
            index === 0
                ? [
                      {
                          balance: -1234.5,
                          category: LedgerMovementCategory.ProfitLoss,
                          code: '8000',
                      },
                  ]
                : [],
    }));
}

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return {
        ...trpcDoubleReact({
            procedures: {
                accounting: {
                    credentials: {
                        list: {
                            query: () => ({
                                data: [
                                    {
                                        id: 'books',
                                        isActive: true,
                                        kind: CredentialKind.EBoekhouden,
                                        label: 'Main',
                                    },
                                ],
                                isPending: false,
                            }),
                        },
                    },
                    visualizations: {
                        history: {
                            query: () => ({ data: HISTORY, isPending: false }),
                        },
                        ledgerMovements: {
                            query: (
                                input: Parameters<typeof ledgerReport>[0],
                            ) => ({
                                data: ledgerReport(input),
                                isPending: false,
                            }),
                        },
                    },
                },
            },
        }),
        abortableQueryTransport: {},
    };
});

it('labels the ledger periods, amounts and metrics in Dutch', () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    try {
        act(() => {
            root.render(
                withMessages(Locale.Dutch, <AccountingVisualizations />),
            );
        });
        const tab = [
            ...container.querySelectorAll<HTMLElement>('[role="tab"]'),
        ].find((candidate) => candidate.textContent === 'Grootboek');
        if (tab === undefined) throw new Error('Ledger tab is missing');
        act(() => {
            tab.dispatchEvent(
                new MouseEvent('mousedown', { bubbles: true, button: 0 }),
            );
        });
        const viewData = container.querySelector<HTMLButtonElement>(
            'button[aria-label="Gegevens bekijken van Winst en verlies"]',
        );
        if (viewData === null) throw new Error('Chart data is missing');
        act(() => {
            viewData.click();
        });

        const table = container.querySelector(
            '[aria-label="Gegevens van Winst en verlies"]',
        )?.textContent;
        expect(table).toContain('Nettoresultaat');
        expect(table).toContain('15 jan. – 31 jan. 2025');
        expect(table).toContain('€\u{A0}1.234,50');
        expect(container.textContent).toContain('8000 · Omzet');
    } finally {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    }
});
