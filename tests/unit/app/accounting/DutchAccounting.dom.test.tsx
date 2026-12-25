import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Booking } from '~/lib/accounting/core/types';
import type { ImportEvent } from '~/lib/accounting/runner-types';

import { PushPanel } from '~/app/[locale]/(dashboard)/profile/accounting/_components/PushPanel';
import { BookingsTable } from '~/app/[locale]/(dashboard)/profile/accounting/_components/ResultTables';
import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { LedgerId, RunId } from '~/lib/accounting/core/ids';
import { errorText } from '~/lib/i18n/ErrorText';
import { Locale } from '~/lib/i18n/Locale';

import { withMessages } from '../../../stubs/withMessages';
import { typeInto } from '../../components/formDialog';

const harness = vi.hoisted(() => ({
    events: [] as ImportEvent[],
    outcomes: {},
    taxCodes: undefined as undefined | { code: string; label: string }[],
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            accounting: {
                ledgers: {
                    list: { query: () => ({ data: [], isError: false }) },
                },
                runs: {
                    get: {
                        query: () => ({ data: { outcomes: harness.outcomes } }),
                    },
                },
                taxCodes: {
                    list: {
                        query: () => ({
                            data: harness.taxCodes,
                            isPending: harness.taxCodes === undefined,
                        }),
                    },
                },
            },
        },
    });
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/accounting/_components/useImportStream',
    () => ({
        useImportStream: () => ({
            abort: vi.fn(),
            error: null,
            events: harness.events,
            reset: vi.fn(),
            running: false,
            start: vi.fn(),
        }),
    }),
);

const SOFTWARE = { id: LedgerId('99'), label: 'Software' };

const BOOKING: Booking = {
    amountEur: 1234.5,
    bank: { id: LedgerId('1'), label: 'Wise EUR' },
    counterpartLedger: SOFTWARE,
    counterpartName: 'Anthropic Ireland',
    date: isoDateSchema.parse('2026-05-01'),
    direction: 'OUT',
    notes: ['USD@ECB1.1188', 'EUR+fee0.50'],
    sourceCurrency: currencyCodeSchema.parse('USD'),
    taxCode: 'BI_EU_INK',
    txnId: 'card-1',
};

const TEN_BOOKINGS = Array.from({ length: 10 }, (_, index) => ({
    ...BOOKING,
    txnId: `card-${String(index)}`,
}));

describe('the accounting screens in Dutch', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.events = [];
        harness.outcomes = {};
        harness.taxCodes = [{ code: 'BI_EU_INK', label: 'Purchase within EU' }];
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

    function render(node: ReactNode): void {
        act(() => {
            root.render(withMessages(Locale.Dutch, node));
        });
    }

    function renderPushPanel(): void {
        render(
            <PushPanel
                accountingCredentialId="books"
                bookings={[BOOKING]}
                onCompleted={vi.fn()}
                runId={RunId('run')}
                targetLabel="Moneybird"
            />,
        );
    }

    it('shows a booking with its amount, date, VAT code and stored conversion notes', () => {
        render(
            <BookingsTable
                bookings={[BOOKING]}
                credentialId="books"
                ledgerOptions={[SOFTWARE]}
                onEdit={vi.fn()}
                rules={[]}
            />,
        );
        act(() => {
            container
                .querySelector<HTMLButtonElement>(
                    ':scope tbody tr > td:first-child button:not([data-slot="card-toggle"])',
                )
                ?.click();
        });

        const head = container.querySelector('thead')?.textContent ?? '';
        expect(head).toContain('Tegenpartij');
        expect(head).toContain('Bedrag');
        const body = container.querySelector('tbody')?.textContent ?? '';
        expect(body).toContain('€\u{A0}1.234,50');
        expect(body).toContain('1 mei 2026');
        expect(body).toContain('Inkoop binnen de EU');
        expect(body).toContain('USD → EUR tegen 1,1188 (ECB)');
        expect(body).toContain('Kosten €\u{A0}0,50');
    });

    it('finds a booking by its VAT label while the tax codes are still loading', () => {
        harness.taxCodes = undefined;
        render(
            <BookingsTable
                bookings={TEN_BOOKINGS}
                credentialId="books"
                ledgerOptions={[SOFTWARE]}
                onEdit={vi.fn()}
                rules={[]}
            />,
        );
        const search = container.querySelector<HTMLInputElement>(
            ':scope input[aria-label="Boekingen zoeken"]',
        );
        if (search === null) throw new Error('Booking search is missing');

        typeInto(search, 'inkoop binnen');
        expect(container.textContent).toContain('Anthropic Ireland');
    });

    it('finds a booking by the VAT label the reader sees, not by its stored code', () => {
        render(
            <BookingsTable
                bookings={TEN_BOOKINGS}
                credentialId="books"
                ledgerOptions={[SOFTWARE]}
                onEdit={vi.fn()}
                rules={[]}
            />,
        );
        const search = container.querySelector<HTMLInputElement>(
            ':scope input[aria-label="Boekingen zoeken"]',
        );
        if (search === null) throw new Error('Booking search is missing');

        typeInto(search, 'inkoop binnen');
        expect(container.textContent).toContain('Anthropic Ireland');
        typeInto(search, 'BI_EU_INK');
        expect(container.textContent).not.toContain('Anthropic Ireland');
    });

    it('writes a streamed failure in Dutch', () => {
        harness.events = [
            {
                error: errorText('accounting.runLog.possibleDuplicate', {
                    date: '2026-01-03',
                    externalId: '77',
                    label: 'Moneybird',
                }),
                kind: 'failed',
                txnId: 'card-1',
            },
        ];
        renderPushPanel();

        expect(container.textContent).toContain(
            '1 boeking boeken in Moneybird.',
        );
        expect(container.textContent).toContain(
            'Mislukt: Mogelijk dubbel: Moneybird heeft al mutatie 77',
        );
    });

    it('writes a log line of a run in Dutch', () => {
        harness.events = [
            {
                kind: 'log',
                level: 'warn',
                message: errorText('accounting.runLog.alreadyPosting'),
            },
        ];
        renderPushPanel();

        expect(container.textContent).toContain(
            'Deze run of een andere run wordt nu geboekt.',
        );
    });

    it('says in Dutch why a booking is locked', () => {
        render(
            <BookingsTable
                bookingLocks={{
                    'card-1': errorText('accounting.bookingLock.posting'),
                }}
                bookings={[BOOKING]}
                credentialId="books"
                ledgerOptions={[SOFTWARE]}
                onEdit={vi.fn()}
                rules={[]}
            />,
        );

        expect(
            container.querySelector(
                ':scope [aria-label="Deze run wordt nu geboekt."]',
            ),
        ).not.toBeNull();
    });

    it('keeps a failure in Dutch once it is read back from the run', () => {
        harness.outcomes = {
            'card-1': {
                error: 'Request timed out',
                errorText: errorText('accounting.requestTimedOut'),
                status: 'failed',
            },
        };
        renderPushPanel();

        expect(container.textContent).not.toContain('Request timed out');
        expect(container.textContent).toContain('Mislukt: ');
    });

    it('still shows the failure text stored with an older run', () => {
        harness.outcomes = {
            'card-1': { error: 'Request timed out', status: 'failed' },
        };
        renderPushPanel();

        expect(container.textContent).toContain('Mislukt: Request timed out');
    });
});
