import { act, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RunDetail } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RunDetail';
import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { CredentialId, LedgerId, RunId } from '~/lib/accounting/core/ids';

import {
    dialogField,
    submitDialog,
    typeInto,
} from '../../components/formDialog';
import {
    chooseRowAction,
    confirmRowAction,
} from '../../components/rowActionsMenu';

type Run = NonNullable<ComponentProps<typeof RunDetail>['initial']>;

const harness = vi.hoisted(() => {
    const page: { run: unknown } = { run: null };
    return {
        invalidate: vi.fn(),
        page,
        start: vi.fn(),
        toast: vi.fn(),
        update: vi.fn(),
    };
});

vi.mock('sonner', () => ({
    toast: { error: harness.toast, success: vi.fn(), warning: vi.fn() },
}));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/accounting/_components/useImportStream',
    () => ({
        useImportStream: () => ({
            abort: vi.fn(),
            error: null,
            events: [],
            reset: vi.fn(),
            running: false,
            start: harness.start,
        }),
    }),
);

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const empty = { query: () => ({ data: [], isError: false }) };
    return trpcDoubleReact({
        procedures: {
            accounting: {
                credentials: {
                    list: {
                        query: () => ({
                            data: [
                                {
                                    id: 'books',
                                    isActive: true,
                                    kind: 'eboekhouden',
                                    label: 'Main',
                                },
                            ],
                            isError: false,
                        }),
                    },
                },
                ledgers: { list: empty },
                rules: { list: empty },
                runs: {
                    get: {
                        query: () => ({
                            data: harness.page.run,
                            isError: false,
                        }),
                    },
                    updateBooking: {
                        mutation: () => ({ mutateAsync: harness.update }),
                    },
                },
                taxCodes: { list: empty },
            },
            queryClient: () => ({
                accounting: {
                    runs: { get: { invalidate: harness.invalidate } },
                },
            }),
        },
    });
});

const LEDGER = { id: LedgerId('99'), label: 'Software' };

function counterpartIn(container: HTMLElement): string | undefined {
    return container.querySelector(':scope tbody th[scope="row"]')?.textContent;
}

function runOf(fields: Partial<Run>): Run {
    return {
        accountingCredentialId: CredentialId('books'),
        apiCredentialIds: [],
        bookingLocks: {},
        bookings: [
            {
                amountEur: 12,
                bank: LEDGER,
                counterpartLedger: LEDGER,
                counterpartName: 'Topstep',
                date: isoDateSchema.parse('2026-10-01'),
                direction: 'OUT',
                notes: [],
                sourceCurrency: currencyCodeSchema.parse('EUR'),
                taxCode: 'GEEN',
                txnId: 'card-1',
            },
        ],
        createdAt: new Date('2026-10-01T09:30:00Z'),
        errorMessage: null,
        id: RunId('run-1'),
        isInterrupted: false,
        outcomes: {},
        startDate: '2026-09-01',
        status: 'planned',
        summary: {
            bookingsCount: 1,
            missingBankCurrencies: [],
            skippedCurrency: 0,
            skippedNoBank: 0,
            totalEur: 12,
            unknownsCount: 0,
        },
        updatedAt: new Date('2026-10-01T09:30:00Z'),
        userId: 'user-1' as Run['userId'],
        ...fields,
    };
}

describe('the run page', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.clearAllMocks();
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

    function render(run: Run) {
        harness.page.run = run;
        act(() => {
            root.render(<RunDetail initial={run} />);
        });
    }

    function button(label: string): HTMLButtonElement | undefined {
        return [...container.querySelectorAll('button')].find(
            ({ textContent }) => textContent === label,
        );
    }

    it('asks before it continues an interrupted run', () => {
        render(runOf({ isInterrupted: true, status: 'posting' }));
        expect(container.textContent).toContain('Interrupted, may be posted');

        act(() => {
            button('Continue')?.click();
        });
        const dialog = document.querySelector('[role="alertdialog"]');
        expect(dialog?.textContent).toContain(
            'Bookings that are already in eBoekhouden are not sent again.',
        );
        expect(dialog?.textContent).toContain(
            'are not sent again. If you changed the reference or description there, that booking is sent twice.',
        );
        expect(harness.start).not.toHaveBeenCalled();

        confirmRowAction('Continue');
        expect(harness.start).toHaveBeenCalledTimes(1);
    });

    it('keeps the currency filter for a run in one currency', () => {
        const run = runOf({});
        const [booking] = run.bookings;
        if (booking === undefined) throw new Error('no booking');
        render({
            ...run,
            bookings: Array.from({ length: 10 }, (_, index) => ({
                ...booking,
                txnId: `card-${String(index)}`,
            })),
        });
        expect(container.textContent).toContain('All currencies');
    });

    it('offers no posting while the run is being posted', () => {
        render(runOf({ status: 'posting' }));
        expect(button('Continue')).toBeUndefined();
        expect(button('Post to eBoekhouden')).toBeUndefined();
    });

    it('posts a planned run without a question', () => {
        render(runOf({}));
        act(() => {
            button('Post to eBoekhouden')?.click();
        });
        expect(harness.start).toHaveBeenCalledTimes(1);
    });

    it('takes a refused edit back and says why', async () => {
        const answer = Promise.withResolvers<never>();
        harness.update.mockReturnValue(answer.promise);
        render(runOf({}));
        chooseRowAction('Topstep booking card-1', 'Edit');
        typeInto(dialogField('Counterpart'), 'Tradeify');
        await submitDialog(
            'Save changes',
            () => new Promise((resolve) => setTimeout(resolve, 0)),
        );
        expect(counterpartIn(container)).toBe('Tradeify');

        await act(async () => {
            answer.reject(new Error('This booking is already posted.'));
            await Promise.resolve();
        });

        expect(counterpartIn(container)).toBe('Topstep');
        expect(harness.toast).toHaveBeenCalledWith(
            'This booking is already posted.',
        );
        expect(harness.invalidate).toHaveBeenCalledWith({ id: 'run-1' });
    });
});
