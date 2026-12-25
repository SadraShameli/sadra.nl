import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Booking, BookingDirection } from '~/lib/accounting/core/types';

import { RunFigures } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RunFigures';
import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { LedgerId } from '~/lib/accounting/core/ids';
import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {},
    });
});

function booking(
    txnId: string,
    direction: BookingDirection,
    amountEur: number,
): Booking {
    return {
        amountEur,
        bank: { id: LedgerId('1'), label: 'Wise EUR' },
        counterpartLedger: { id: LedgerId('99'), label: 'Software' },
        counterpartName: 'Anthropic Ireland',
        date: isoDateSchema.parse('2026-10-01'),
        direction,
        notes: [],
        sourceCurrency: currencyCodeSchema.parse('EUR'),
        taxCode: 'BI_EU_INK',
        txnId,
    };
}

const BOOKINGS: readonly Booking[] = [
    booking('in-1', 'IN', 30),
    booking('out-1', 'OUT', 7.5),
    booking('out-2', 'OUT', 4.5),
];

const mounted: { container: HTMLDivElement; root: Root }[] = [];

function figureFor(container: HTMLElement, label: string): HTMLElement {
    const term = [...container.querySelectorAll('dt')].find(
        (dt) => dt.textContent === label,
    );
    const value = term?.nextElementSibling;
    if (!(value instanceof HTMLElement) || value.tagName !== 'DD') {
        throw new Error(`No figure labelled ${label}`);
    }
    return value;
}

function render(): HTMLDivElement {
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    mounted.push({ container, root });
    act(() => {
        root.render(
            <RunFigures
                bookings={BOOKINGS}
                findings={{
                    skipped: 0,
                    unknownNames: 1,
                    unknownTransactions: 3,
                }}
            />,
        );
    });
    return container;
}

describe('the run totals strip', () => {
    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    });

    afterEach(() => {
        for (const { container, root } of mounted.splice(0)) {
            act(() => root.unmount());
            container.remove();
        }
        vi.unstubAllGlobals();
    });

    it('labels every total and shows the same figures the run produced', () => {
        const container = render();

        expect(figureFor(container, 'Bookings').textContent).toBe('3');
        expect(figureFor(container, 'In').textContent).toBe(
            localeFormat(Locale.English).euros(30),
        );
        expect(figureFor(container, 'Out').textContent).toBe(
            localeFormat(Locale.English).euros(12),
        );
        expect(figureFor(container, 'Result').textContent).toBe('+€18');
        expect(figureFor(container, 'Unknown names').textContent).toBe('1');
        expect(container.textContent).toContain('3 transactions');
        expect(figureFor(container, 'Skipped').textContent).toBe('0');
    });

    it('shows unknown and skipped counts in the default ink, never a warning colour', () => {
        const container = render();

        for (const label of ['Unknown names', 'Skipped']) {
            const figure = figureFor(container, label);
            expect(figure.classList.contains('text-ink')).toBe(true);
            expect(figure.classList.contains('text-warning')).toBe(false);
        }
    });
});
