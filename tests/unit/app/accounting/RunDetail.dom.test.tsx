import { act, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RunDetail } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RunDetail';
import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import {
    CredentialId,
    ExternalId,
    LedgerId,
    RunId,
} from '~/lib/accounting/core/ids';
import { formatDisplayDateTime } from '~/lib/format';
import { routes } from '~/lib/site/routes';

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

function showColumn(name: string) {
    const menu = [...document.querySelectorAll('button')].find(
        ({ textContent }) => textContent === 'Columns',
    );
    act(() => {
        menu?.dispatchEvent(
            new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
        );
    });
    const item = [
        ...document.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]'),
    ].find(({ textContent }) => textContent === name);
    if (item === undefined) throw new Error(`no ${name} column`);
    act(() => {
        item.click();
    });
}

function timesFirstReferenceShows(): number {
    return document.body.textContent.split('card-0').length - 1;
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
        expect(container.textContent).toContain('Interrupted, check it');

        act(() => {
            button('Continue posting')?.click();
        });
        const dialog = document.querySelector('[role="alertdialog"]');
        expect(dialog?.textContent).toContain(
            'Bookings that are already in Main are not sent again.',
        );
        expect(dialog?.textContent).toContain(
            'are not sent again. If you changed the reference or description there, that booking is sent twice.',
        );
        expect(harness.start).not.toHaveBeenCalled();

        confirmRowAction('Continue');
        expect(harness.start).toHaveBeenCalledTimes(1);
    });

    it('offers the currency filter only for a run in several currencies', () => {
        const run = runOf({});
        const [booking] = run.bookings;
        if (booking === undefined) throw new Error('no booking');
        const bookings = Array.from({ length: 10 }, (_, index) => ({
            ...booking,
            txnId: `card-${String(index)}`,
        }));
        render({ ...run, bookings });
        expect(container.textContent).toContain('All VAT codes');
        expect(container.textContent).not.toContain('All currencies');
        const dollars = currencyCodeSchema.parse('USD');
        render({
            ...run,
            bookings: [
                ...bookings,
                { ...booking, sourceCurrency: dollars, txnId: 'card-usd' },
            ],
        });
        expect(container.textContent).toContain('All currencies');
    });

    it('says only that an empty import has no bookings, and offers no posting', () => {
        render(runOf({ bookings: [] }));
        expect(container.textContent).toContain('This import has no bookings');
        expect(button('Post to Main')).toBeUndefined();
    });

    it('shows money in, money out and the result apart, never their sum', () => {
        const run = runOf({});
        const [booking] = run.bookings;
        if (booking === undefined) throw new Error('no booking');
        render({
            ...run,
            bookings: [
                { ...booking, amountEur: 100.1, direction: 'IN' },
                { ...booking, amountEur: 40.2, txnId: 'card-2' },
            ],
            summary: run.summary && { ...run.summary, totalEur: 140.3 },
        });
        const figures = container.querySelector('.app-stat-strip')?.textContent;
        expect(figures).toContain('In€100.10');
        expect(figures).toContain('Out€40.20');
        expect(figures).toContain('Result+€59.90');
        expect(container.textContent).not.toContain('140.30');
    });

    it('says what is posted and what is left of a partly posted run', () => {
        const run = runOf({ status: 'partial' });
        const [booking] = run.bookings;
        if (booking === undefined) throw new Error('no booking');
        render({
            ...run,
            bookings: ['card-1', 'card-2', 'card-3'].map((txnId) => ({
                ...booking,
                txnId,
            })),
            outcomes: {
                'card-1': { externalId: ExternalId('501'), status: 'posted' },
                'card-2': { externalId: ExternalId('502'), status: 'posted' },
                'card-3': {
                    error: 'The ledger account is blocked.',
                    status: 'failed',
                },
            },
        });
        expect(container.textContent).toContain(
            '2 posted, 1 left to post (1 failed).',
        );
        expect(container.textContent).not.toContain('Posting 3 bookings');
        expect(container.textContent).toContain(
            'The ledger account is blocked.',
        );
    });

    it('offers no posting while the run is being posted', () => {
        render(runOf({ status: 'posting' }));
        expect(button('Continue posting')).toBeUndefined();
        expect(button('Post to Main')).toBeUndefined();
    });

    function askToPost() {
        act(() => {
            button('Post to Main')?.click();
        });
        expect(
            document.querySelector('[role="alertdialog"]')?.textContent,
        ).toContain('Post 1 booking to Main?');
        expect(harness.start).not.toHaveBeenCalled();
    }

    it('asks before it posts a planned run, and sends nothing when that is cancelled', () => {
        render(runOf({}));
        askToPost();
        confirmRowAction('Cancel');
        expect(harness.start).not.toHaveBeenCalled();
        askToPost();
        confirmRowAction('Post to Main');
        expect(harness.start).toHaveBeenCalledTimes(1);
    });

    it('says how far a run is that is being posted elsewhere', () => {
        const run = runOf({ status: 'posting' });
        const [booking] = run.bookings;
        if (booking === undefined) throw new Error('no booking');
        render({
            ...run,
            bookings: [booking, { ...booking, txnId: 'card-2' }],
            outcomes: {
                'card-1': { externalId: ExternalId('501'), status: 'posted' },
            },
        });
        expect(container.textContent).toContain('Posting now: 1 of 2.');
        expect(container.textContent).not.toContain('left to post');
    });

    it('writes the amount in the edit window with the sign of the table', () => {
        render(runOf({}));
        chooseRowAction('Topstep, 1 Oct 2026', 'Edit');
        expect(
            document.querySelector('[role="dialog"]')?.textContent,
        ).toContain('1 Oct 2026 · -€12 · Topstep');
    });

    it('says the reference of a booking once', () => {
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
        act(() => {
            container
                .querySelector<HTMLButtonElement>(
                    ':scope tbody button[aria-expanded="false"]',
                )
                ?.click();
        });
        expect(timesFirstReferenceShows()).toBe(1);
        showColumn('Reference');
        expect(timesFirstReferenceShows()).toBe(1);
    });

    it.each(['failed', 'partial'] as const)(
        'can post a %s run again, for what is still open',
        (status) => {
            render(
                runOf({
                    outcomes: { 'card-1': { error: 'x', status: 'failed' } },
                    status,
                }),
            );
            askToPost();
            confirmRowAction('Post to Main');
            expect(harness.start).toHaveBeenCalledTimes(1);
        },
    );

    it('offers no posting for a posted run or a run without its connection', () => {
        render(runOf({ status: 'posted' }));
        expect(button('Post to Main')).toBeUndefined();
        expect(container.textContent).toContain('The booking is posted.');
        render(runOf({ accountingCredentialId: null }));
        expect(container.textContent).not.toContain('Post to');
    });

    it('warns that bookings of an interrupted run may already be posted', () => {
        render(runOf({ isInterrupted: true, status: 'posting' }));
        expect(container.textContent).toContain(
            'Some bookings may already be posted.',
        );
        expect(container.textContent).toContain('Not confirmed');
    });

    it('keeps the reason and the lock of a booking that may already be posted', () => {
        const lock = 'This booking may already be posted.';
        render(
            runOf({
                bookingLocks: { 'card-1': lock },
                outcomes: {
                    'card-1': {
                        error: 'It may be there. Post again in 10 minutes.',
                        mayBePosted: true,
                        status: 'failed',
                    },
                },
                status: 'failed',
            }),
        );
        expect(container.textContent).toContain(
            'It may be there. Post again in 10 minutes.',
        );
        expect(
            container.querySelector(
                `:scope [aria-label="${CSS.escape(lock)}"]`,
            ),
        ).not.toBeNull();
        expect(container.querySelector('.app-row-actions')).toBeNull();
    });

    it('counts what was skipped for its currency and for a missing bank account', () => {
        const run = runOf({});
        render({
            ...run,
            summary: run.summary && {
                ...run.summary,
                skippedCurrency: 2,
                skippedNoBank: 3,
            },
        });
        expect(
            container.querySelector('.app-stat-strip')?.textContent,
        ).toContain('Skipped5');
    });

    it('shows why a run failed and links to the connections', () => {
        render(
            runOf({ errorMessage: 'The token was refused', status: 'failed' }),
        );
        const alert = container.querySelector('[role="alert"]');
        expect(alert?.textContent).toContain('The token was refused.');
        expect(alert?.querySelector('a')?.getAttribute('href')).toBe(
            routes.accounting.connections,
        );
    });

    it('is titled with its date and links back to the imports', () => {
        const run = runOf({});
        render(run);
        expect(container.querySelector('h1')?.textContent).toBe(
            formatDisplayDateTime(run.createdAt),
        );
        const back = container.querySelector(':scope header a');
        expect(back?.textContent).toBe('Imports');
        expect(back?.getAttribute('href')).toBe(routes.accounting.runs);
    });

    it('takes a refused edit back and says why', async () => {
        const answer = Promise.withResolvers<never>();
        harness.update.mockReturnValue(answer.promise);
        render(runOf({}));
        chooseRowAction('Topstep, 1 Oct 2026', 'Edit');
        typeInto(dialogField('Counterpart'), 'Tradeify');
        await submitDialog(
            'Save',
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
