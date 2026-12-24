import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MetricUnit } from '~/app/[locale]/(dashboard)/profile/accounting/visualizations/_components/AccountingChart';
import {
    AccountingChartView,
    AccountingChartViewContext,
} from '~/app/[locale]/(dashboard)/profile/accounting/visualizations/_components/AccountingChartTypeSelect';
import {
    AccountingRanking,
    type RankingItem,
} from '~/app/[locale]/(dashboard)/profile/accounting/visualizations/_components/AccountingRanking';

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

    function renderRanking(
        items: readonly RankingItem[],
        view = AccountingChartView.Default,
    ) {
        act(() => {
            root.render(
                <AccountingChartViewContext value={view}>
                    <AccountingRanking
                        description="Period movement"
                        items={items}
                        title="Ledger movements"
                        unit={MetricUnit.Euros}
                    />
                </AccountingChartViewContext>,
            );
        });
    }

    it('keeps signed values and expansion when changing views', () => {
        const items = Array.from({ length: 9 }, (_, index) => ({
            id: String(index),
            label: `Ledger ${String(index)}`,
            value: index === 0 ? -100.25 : index,
        }));
        renderRanking(items);

        expect(container.querySelector('ol')?.childElementCount).toBe(8);
        expect(container.textContent).toContain('-€100.25');
        const expand = [...container.querySelectorAll('button')].find(
            (button) => button.textContent === 'Show all 9',
        );
        if (expand === undefined)
            throw new Error('Expansion button is missing');
        act(() => {
            expand.click();
        });

        renderRanking(items, AccountingChartView.HorizontalBar);
        expect(container.querySelector('tbody')?.childElementCount).toBe(9);
        expect(container.querySelector('tbody')?.textContent).toContain(
            '-€100.25',
        );

        renderRanking(items, AccountingChartView.Donut);
        expect(container.querySelector('tbody')?.childElementCount).toBe(9);
        expect(container.querySelector('tbody')?.textContent).toContain(
            '-€100.25',
        );
        expect(container.querySelector('figcaption')?.textContent).toContain(
            'Share of absolute values',
        );
        expect(expand.getAttribute('aria-expanded')).toBe('true');
    });

    it('explains a zero-only share without rendering a chart', () => {
        renderRanking(
            [{ id: 'zero', label: 'Zero balance', value: 0 }],
            AccountingChartView.Pie,
        );

        expect(container.textContent).toContain(
            'All displayed values are zero.',
        );
        expect(container.querySelector('tbody')?.textContent).toContain(
            '€0.00',
        );
        expect(container.querySelector('[data-slot="chart"]')).toBeNull();
    });
});
