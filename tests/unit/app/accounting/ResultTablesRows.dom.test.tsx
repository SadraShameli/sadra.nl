import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Booking, ConversionResult } from '~/lib/accounting/core/types';

import { BookingsTable } from '~/app/[locale]/(dashboard)/profile/accounting/_components/BookingsTable';
import { UnknownsTable } from '~/app/[locale]/(dashboard)/profile/accounting/_components/ResultTables';
import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { LedgerId } from '~/lib/accounting/core/ids';

import {
    dialogField,
    dialogTitled,
    submitDialog,
    typeInto,
} from '../../components/formDialog';
import {
    chooseRowAction,
    closeRowActions,
    isRowActionDisabled,
    openRowActions,
} from '../../components/rowActionsMenu';

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const mutation = {
        mutation: () => ({ isPending: false, mutate: vi.fn() }),
    };

    return trpcDoubleReact({
        procedures: {
            accounting: {
                ledgers: {
                    list: { query: () => ({ data: [], isError: false }) },
                },
                rules: {
                    backtest: {
                        query: () => ({
                            data: undefined,
                            isFetching: false,
                        }),
                    },
                    create: mutation,
                    update: mutation,
                },
                taxCodes: {
                    list: {
                        query: () => ({
                            data: [
                                {
                                    code: 'BI_EU_INK',
                                    label: 'EU purchase',
                                },
                            ],
                            isPending: false,
                        }),
                    },
                },
            },
            queryClient: () => ({
                accounting: {
                    rules: { list: { invalidate: vi.fn() } },
                },
            }),
        },
    });
});

const SOFTWARE = { id: LedgerId('99'), label: 'Software' };

const BOOKING: Booking = {
    amountEur: 12,
    bank: { id: LedgerId('1'), label: 'Wise EUR' },
    counterpartLedger: SOFTWARE,
    counterpartName: 'Anthropic Ireland',
    date: isoDateSchema.parse('2026-10-01'),
    direction: 'OUT',
    notes: [],
    sourceCurrency: currencyCodeSchema.parse('EUR'),
    taxCode: 'BI_EU_INK',
    txnId: 'card-1',
};

const RESULT: ConversionResult = {
    bookings: [BOOKING],
    matches: [],
    missingBankCurrencies: [],
    skippedCurrency: 0,
    skippedNoBank: 0,
    unknowns: [
        {
            count: 2,
            direction: 'IN',
            firstSeen: isoDateSchema.parse('2026-09-01'),
            lastSeen: isoDateSchema.parse('2026-10-01'),
            rawName: 'UNKNOWN SHOP',
        },
    ],
};

describe('the run result rows', () => {
    let container: HTMLDivElement;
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
    });

    it('edits a booking from its row menu and hands back the patch', async () => {
        const onEdit = vi.fn();
        act(() => {
            root.render(
                <BookingsTable
                    bookings={[BOOKING]}
                    credentialId="books"
                    ledgerOptions={[SOFTWARE]}
                    onEdit={onEdit}
                    rules={[]}
                />,
            );
        });
        expect(
            container.querySelector(':scope tbody th[scope="row"]')
                ?.textContent,
        ).toBe('Anthropic Ireland');
        chooseRowAction('Anthropic Ireland, 1 Oct 2026', 'Edit');
        dialogTitled('Edit booking');
        const counterpart = dialogField('Counterpart');
        expect(counterpart.value).toBe('Anthropic Ireland');
        typeInto(counterpart, 'Anthropic PBC');
        await submitDialog(
            'Save changes',
            () => new Promise((resolve) => setTimeout(resolve, 0)),
        );
        expect(onEdit).toHaveBeenCalledWith('card-1', {
            counterpartLedger: SOFTWARE,
            counterpartName: 'Anthropic PBC',
            direction: 'OUT',
            isRefund: false,
            taxCode: 'BI_EU_INK',
        });
    });

    it('keeps each conversion and reference in the row detail, read as a sentence with the fee on its own line', () => {
        act(() => {
            root.render(
                <BookingsTable
                    bookings={[
                        { ...BOOKING, notes: ['USD@ECB1.1188'] },
                        { ...BOOKING, notes: ['EUR+fee0.50'], txnId: 'card-2' },
                    ]}
                    credentialId="books"
                    ledgerOptions={[SOFTWARE]}
                    onEdit={vi.fn()}
                    rules={[]}
                />,
            );
        });
        expect(container.querySelector('tbody')?.textContent).not.toContain(
            'EUR, no conversion',
        );
        for (const expander of container.querySelectorAll<HTMLButtonElement>(
            ':scope tbody tr > td:first-child button:not([data-slot="card-toggle"])',
        )) {
            act(() => {
                expander.click();
            });
        }
        const body = container.querySelector('tbody')?.textContent ?? '';
        expect(body).toContain('card-2');
        expect(body).toContain('USD → EUR at 1.1188 (ECB)');
        expect(body).toContain('EUR, no conversion');
        expect(body).toContain('Fee €0.50');
        expect(body).not.toContain('@ECB');
        expect(body).not.toContain('+fee');
    });

    it('starts a rule for an unknown counterpart from the button in its row', () => {
        act(() => {
            root.render(
                <UnknownsTable
                    credentialId="books"
                    ledgerOptions={[SOFTWARE]}
                    result={RESULT}
                />,
            );
        });
        act(() => {
            container
                .querySelector<HTMLButtonElement>(
                    ':scope button[aria-label="Add a rule for UNKNOWN SHOP"]',
                )
                ?.click();
        });
        const dialog = dialogTitled('Add rule');
        expect(
            dialog.querySelector<HTMLInputElement>(
                ':scope input[placeholder="e.g. amazon"]',
            )?.value,
        ).toBe('UNKNOWN SHOP');
        expect(
            [...dialog.querySelectorAll(':scope [role="combobox"]')].map(
                (select) => select.textContent,
            ),
        ).toContain('In');
    });

    it('offers no rule button on unknowns when no rule can be created', () => {
        act(() => {
            root.render(<UnknownsTable result={RESULT} />);
        });
        expect(
            container.querySelector(
                ':scope button[aria-label^="Create a rule for"]',
            ),
        ).toBeNull();
    });

    it('changes only the ledger of a booking from its row, and not on a locked one', () => {
        const onEdit = vi.fn();
        const hardware = { id: LedgerId('100'), label: 'Hardware' };
        act(() => {
            root.render(
                <BookingsTable
                    bookingLocks={{ 'card-2': 'This booking is posted.' }}
                    bookings={[
                        BOOKING,
                        {
                            ...BOOKING,
                            counterpartName: 'Posted Shop',
                            txnId: 'card-2',
                        },
                    ]}
                    credentialId="books"
                    ledgerOptions={[SOFTWARE, hardware]}
                    onEdit={onEdit}
                    rules={[]}
                />,
            );
        });
        const pickers = container.querySelectorAll<HTMLButtonElement>(
            ':scope button[aria-label^="Ledger of"]',
        );
        expect(
            [...pickers].map((picker) => picker.getAttribute('aria-label')),
        ).toEqual(['Ledger of Anthropic Ireland: Software']);
        act(() => {
            pickers[0]?.click();
        });
        const option = [
            ...document.querySelectorAll<HTMLElement>('[role="option"]'),
        ].find((entry) => entry.textContent === 'Hardware');
        act(() => {
            option?.click();
        });
        expect(onEdit.mock.calls).toEqual([
            ['card-1', { counterpartLedger: hardware }],
        ]);
    });

    it('keeps a locked booking from being edited and says why', () => {
        const reason = 'This booking is already posted.';
        act(() => {
            root.render(
                <BookingsTable
                    bookingLocks={{ 'card-1': reason }}
                    bookings={[
                        BOOKING,
                        {
                            ...BOOKING,
                            counterpartName: 'Topstep',
                            txnId: 'card-2',
                        },
                    ]}
                    credentialId="books"
                    ledgerOptions={[SOFTWARE]}
                    onEdit={vi.fn()}
                    rules={[]}
                />,
            );
        });
        expect(
            container.querySelectorAll(
                `:scope [aria-label="${CSS.escape(reason)}"]`,
            ),
        ).toHaveLength(1);
        expect(
            container.querySelector(
                ':scope button[aria-label="Edit: Anthropic Ireland, 1 Oct 2026"]',
            ),
        ).toBeNull();
        openRowActions('Topstep, 1 Oct 2026');
        expect(isRowActionDisabled('Edit')).toBe(false);
        closeRowActions();
        act(() => {
            container
                .querySelector<HTMLButtonElement>(
                    ':scope tbody tr > td:first-child button:not([data-slot="card-toggle"])',
                )
                ?.click();
        });
        expect(container.querySelector('tbody')?.textContent).toContain(reason);
    });
});
