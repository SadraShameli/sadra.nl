import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    AccountingRanking,
    type RankingItem,
} from '~/app/[locale]/(dashboard)/profile/accounting/visualizations/_components/AccountingRanking';
import { MetricUnit } from '~/app/[locale]/(dashboard)/profile/accounting/visualizations/_components/MetricValue';

interface DrawnBar {
    readonly end: number;
    readonly start: number;
}

describe('AccountingRanking', () => {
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
        container.remove();
        vi.unstubAllGlobals();
    });

    function renderRanking(items: readonly RankingItem[]) {
        act(() => {
            root.render(
                <AccountingRanking
                    description="Period movement"
                    items={items}
                    title="Ledger movements"
                    unit={MetricUnit.Euros}
                />,
            );
        });
    }

    function renderValues(...values: readonly number[]) {
        renderRanking(
            values.map((value, index) => ({
                id: String(index),
                label: `Ledger ${String(index)}`,
                value,
            })),
        );
    }

    function barOf(label: string): DrawnBar {
        const row = [...container.querySelectorAll('li')].find((item) =>
            item.textContent.startsWith(label),
        );
        const bar = row?.querySelector<HTMLElement>(
            '[data-slot="ranking-bar"]',
        );
        if (!bar) throw new Error(`${label} has no bar`);
        const start = Number(bar.style.left.replace('%', ''));
        return { end: start + Number(bar.style.width.replace('%', '')), start };
    }

    function zeroLine(): null | number {
        const line = container.querySelector<HTMLElement>(
            '[data-slot="ranking-zero"]',
        );
        return line === null ? null : Number(line.style.left.replace('%', ''));
    }

    it('draws a negative amount to the left of zero and a positive one to the right', () => {
        renderValues(300, -100);
        expect(zeroLine()).toBe(25);
        expect(barOf('Ledger 0')).toEqual({ end: 100, start: 25 });
        expect(barOf('Ledger 1')).toEqual({ end: 25, start: 0 });
        expect(container.textContent).toContain('-€100');
    });

    it('starts every bar at the left when all amounts are positive', () => {
        renderValues(200, 50);
        expect(zeroLine()).toBeNull();
        expect(barOf('Ledger 0')).toEqual({ end: 100, start: 0 });
        expect(barOf('Ledger 1')).toEqual({ end: 25, start: 0 });
    });

    it('ends every bar at the right when all amounts are negative', () => {
        renderValues(-200, -50);
        expect(barOf('Ledger 0')).toEqual({ end: 100, start: 0 });
        expect(barOf('Ledger 1')).toEqual({ end: 100, start: 75 });
    });

    it('draws no bar for amounts of zero', () => {
        renderValues(0, 0);
        expect(barOf('Ledger 0')).toEqual({ end: 0, start: 0 });
        expect(zeroLine()).toBeNull();
    });

    it('keeps the scale when the smaller amounts are shown', () => {
        renderValues(100, 90, 80, 70, 60, 50, 40, 30, -25);
        expect(container.querySelector('ol')?.childElementCount).toBe(8);
        const before = barOf('Ledger 1');
        expect(zeroLine()).toBe(20);
        const expand = [...container.querySelectorAll('button')].find(
            (button) => button.textContent === 'Show all 9',
        );
        act(() => {
            expand?.click();
        });
        expect(container.querySelector('ol')?.childElementCount).toBe(9);
        expect(barOf('Ledger 1')).toEqual(before);
        expect(barOf('Ledger 8')).toEqual({ end: 20, start: 0 });
    });
});
