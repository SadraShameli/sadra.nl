import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Booking } from '~/lib/accounting/core/types';

import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { LedgerId } from '~/lib/accounting/core/ids';

import { PostingHarness } from './PostingHarness';

const stream = vi.hoisted(() => ({
    events: [] as object[],
    run: undefined as undefined | { outcomes: Record<string, object> },
    running: false,
    start: vi.fn(),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            accounting: {
                ledgers: { list: { query: () => ({ data: [] }) } },
                runs: { get: { query: () => ({ data: stream.run }) } },
                taxCodes: { list: { query: () => ({ data: [] }) } },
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
            events: stream.events,
            reset: vi.fn(),
            running: stream.running,
            start: stream.start,
        }),
    }),
);

function booking(txnId: string): Booking {
    return {
        amountEur: 12,
        bank: { id: LedgerId('1'), label: 'Wise EUR' },
        counterpartLedger: { id: LedgerId('99'), label: 'Software' },
        counterpartName: 'Anthropic Ireland',
        date: isoDateSchema.parse('2026-10-01'),
        direction: 'OUT',
        notes: [],
        sourceCurrency: currencyCodeSchema.parse('EUR'),
        taxCode: 'BI_EU_INK',
        txnId,
    };
}

const mounted: { container: HTMLDivElement; root: Root }[] = [];

function buttonIn(parent: ParentNode, label: string): HTMLButtonElement {
    const found = [...parent.querySelectorAll('button')].find(
        ({ textContent }) => textContent.trim() === label,
    );
    if (found === undefined) throw new Error(`no ${label} button`);
    return found;
}

function question(): Element {
    const dialog = document.querySelector('[role="alertdialog"]');
    if (dialog === null) throw new Error('nothing was asked');
    return dialog;
}

function render(onCompleted = vi.fn()): HTMLDivElement {
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    mounted.push({ container, root });
    act(() => {
        root.render(
            <PostingHarness
                bookings={[booking('card-1'), booking('card-2')]}
                onCompleted={onCompleted}
            />,
        );
    });
    return container;
}

function spinnersIn(container: HTMLElement): number {
    return container.querySelectorAll('[role="status"]').length;
}

describe('posting an import', () => {
    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    });

    afterEach(() => {
        for (const { container, root } of mounted.splice(0)) {
            act(() => root.unmount());
            container.remove();
        }
        stream.events = [];
        stream.run = undefined;
        stream.running = false;
        stream.start.mockClear();
        vi.unstubAllGlobals();
    });

    it('shows no spinner on bookings that are waiting to be posted', () => {
        expect(spinnersIn(render())).toBe(0);
    });

    it('says that the bookings wait while a push is running', () => {
        stream.running = true;
        const text = render().querySelector('tbody')?.textContent ?? '';
        expect(text.match(/Waiting/gu)).toHaveLength(2);
    });

    it('puts a failed booking first, with its whole reason below it', () => {
        const reason =
            'Not sent: this booking may already be there. Try again in 10 minutes.';
        stream.run = {
            outcomes: {
                'card-1': { externalId: '7', status: 'posted' },
                'card-2': { error: reason, status: 'failed' },
            },
        };
        const rows = [...render().querySelectorAll(':scope tbody tr')].map(
            ({ textContent }) => textContent,
        );
        expect(rows[0]).toContain('Failed');
        expect(rows[1]).toBe(reason);
        expect(rows[2]).toContain('Posted');
    });

    it('reports only what this send posted, not what an earlier one did', () => {
        stream.run = {
            outcomes: {
                'card-1': { externalId: '7', status: 'posted' },
                'card-2': { error: 'refused', status: 'failed' },
            },
        };
        stream.events = [
            { error: 'refused again', kind: 'failed', txnId: 'card-2' },
            { kind: 'done' },
        ];
        const onCompleted = vi.fn();
        render(onCompleted);
        expect(onCompleted).toHaveBeenCalledExactlyOnceWith({
            failed: 1,
            posted: 0,
            unconfirmed: 0,
        });
    });

    it('says of a booking that may be posted that it is not confirmed, not that it failed', () => {
        stream.run = {
            outcomes: {
                'card-1': { externalId: '7', status: 'posted' },
                'card-2': {
                    error: 'It may be there.',
                    mayBePosted: true,
                    status: 'failed',
                },
            },
        };
        const rows = [...render().querySelectorAll(':scope tbody tr')].map(
            ({ textContent }) => textContent,
        );
        expect(rows[0]).toContain('Not confirmed');
        expect(rows[1]).toBe('It may be there.');
        expect(rows.join('')).not.toContain('Failed');
    });

    it('counts a booking that may be posted apart from a failed one', () => {
        stream.events = [
            { current: 1, kind: 'progress', stage: 'post', total: 1 },
            {
                error: 'timed out',
                kind: 'failed',
                mayBePosted: true,
                txnId: 'card-1',
            },
            { kind: 'done' },
        ];
        const onCompleted = vi.fn();
        expect(render(onCompleted).textContent).toContain(
            '0 posted, 1 not confirmed',
        );
        expect(onCompleted).toHaveBeenCalledExactlyOnceWith({
            failed: 0,
            posted: 0,
            unconfirmed: 1,
        });
    });

    it('shows why a push was refused or paused', () => {
        const message = 'Another run is being posted right now.';
        stream.events = [{ kind: 'log', level: 'error', message }];
        expect(render().textContent).toContain(message);
    });

    it('sends the import and its connection, and nothing else', () => {
        stream.run = { outcomes: {} };
        const container = render();
        act(() => buttonIn(container, 'Post to eBoekhouden').click());
        act(() => buttonIn(question(), 'Post to eBoekhouden').click());
        expect(stream.start).toHaveBeenCalledOnce();
        const [request] = stream.start.mock.calls[0] as [
            { body: string; method: string; url: string },
        ];
        expect(request.url).toBe('/api/accounting/post');
        expect(request.method).toBe('POST');
        expect(JSON.parse(request.body)).toEqual({
            accountingCredentialId: 'books',
            runId: 'run',
        });
    });

    it('asks before a new import is posted, and sends nothing when that is cancelled', () => {
        stream.run = { outcomes: {} };
        const container = render();
        act(() => buttonIn(container, 'Post to eBoekhouden').click());
        expect(question().textContent).toContain(
            'Post 2 bookings to eBoekhouden?',
        );
        act(() => buttonIn(question(), 'Cancel').click());
        expect(stream.start).not.toHaveBeenCalled();
        act(() => buttonIn(container, 'Post to eBoekhouden').click());
        act(() => buttonIn(question(), 'Post to eBoekhouden').click());
        expect(stream.start).toHaveBeenCalledOnce();
    });

    it('cannot send twice at the same time', () => {
        stream.run = { outcomes: {} };
        stream.running = true;
        const container = render();
        const button = [...container.querySelectorAll('button')].find(
            ({ textContent }) => textContent.includes('Post to eBoekhouden'),
        );
        expect(button?.disabled).toBe(true);
    });

    it('shows how far the posting is, with what was posted and what failed', () => {
        stream.events = [
            { current: 2, kind: 'progress', stage: 'post', total: 2 },
            { externalId: '7', kind: 'posted', txnId: 'card-1' },
            { error: 'refused', kind: 'failed', txnId: 'card-2' },
        ];
        const text = render().textContent;
        expect(text).toContain('2 of 2');
        expect(text).toContain('1 posted, 1 failed');
    });
});
