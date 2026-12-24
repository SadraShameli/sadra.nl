import { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import type { AccountingChartPeriod } from '~/lib/accounting/visualization';

import {
    AccountingChart,
    type AccountingMetric,
    MetricKey,
    MetricStyle,
    MetricUnit,
} from '~/app/[locale]/(dashboard)/profile/accounting/visualizations/_components/AccountingChart';
import {
    AccountingChartTypeSelect,
    AccountingChartView,
    AccountingChartViewContext,
    accountingValueDomain,
} from '~/app/[locale]/(dashboard)/profile/accounting/visualizations/_components/AccountingChartTypeSelect';
import { AccountingRanking } from '~/app/[locale]/(dashboard)/profile/accounting/visualizations/_components/AccountingRanking';

import { pickOption } from '../../prop-calculator/accounts/pickOption';

interface ReturnPoint extends AccountingChartPeriod {
    readonly net: number;
    readonly rate: null | number;
}

const POINTS: readonly ReturnPoint[] = [
    {
        from: '2026-01-01',
        label: 'Jan 2026',
        net: -125,
        rate: -0.25,
        to: '2026-01-31',
    },
    {
        from: '2026-02-01',
        label: 'Feb 2026',
        net: 80,
        rate: null,
        to: '2026-02-28',
    },
];

const METRICS: readonly AccountingMetric<ReturnPoint>[] = [
    {
        color: 'var(--chart-1)',
        key: MetricKey.Net,
        label: 'Net',
        style: MetricStyle.Bar,
        unit: MetricUnit.Euros,
        value: (point) => point.net,
    },
    {
        color: 'var(--chart-2)',
        key: MetricKey.Return,
        label: 'Return',
        style: MetricStyle.Line,
        unit: MetricUnit.Percent,
        value: (point) => point.rate,
    },
];

function ChartDashboard() {
    const [view, setView] = useState(AccountingChartView.Default);
    return (
        <AccountingChartViewContext value={view}>
            <AccountingChartTypeSelect onChange={setView} value={view} />
            <AccountingChart
                description="Return over time"
                metrics={METRICS}
                points={POINTS}
                title="Returns"
            />
            <AccountingRanking
                description="Ledger amounts"
                items={[{ id: 'expenses', label: 'Expenses', value: -125 }]}
                title="Ledgers"
                unit={MetricUnit.Euros}
            />
        </AccountingChartViewContext>
    );
}

it('preserves data and series filters when switching all charts with one control', async () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    try {
        act(() => {
            root.render(<ChartDashboard />);
        });
        const picker =
            container.querySelector<HTMLElement>('[role="combobox"]');
        if (picker === null) throw new Error('Chart type select is missing');
        act(() => {
            container
                .querySelector<HTMLButtonElement>(
                    'button[aria-label="View data for Returns"]',
                )
                ?.click();
        });
        const table = container.querySelector('table');
        const originalValues = table?.textContent;
        expect(originalValues).toContain('-€125.00');
        expect(originalValues).toContain('-25.0%');
        expect(originalValues).toContain('Unavailable');

        await pickOption(picker, 'Stepped area');
        expect(
            container.querySelector('[data-chart-type="step-area"]'),
        ).not.toBeNull();
        expect(container.querySelector('table')?.textContent).toBe(
            originalValues,
        );

        const netSeries = [
            ...container.querySelectorAll<HTMLButtonElement>(
                'button[aria-pressed]',
            ),
        ].find((button) => button.textContent.trim() === 'Net');
        if (netSeries === undefined) throw new Error('Net series is missing');
        act(() => {
            netSeries.click();
        });

        await pickOption(picker, 'Dots');
        expect(netSeries.getAttribute('aria-pressed')).toBe('false');
        expect(
            container.querySelector('[data-chart-type="dots"]'),
        ).not.toBeNull();
        const filteredValues = container.querySelector('table')?.textContent;
        expect(filteredValues).not.toContain('-€125.00');
        expect(filteredValues).toContain('-25.0%');
        expect(filteredValues).toContain('Unavailable');

        await pickOption(picker, 'Column');
        expect(container.querySelectorAll('[role="combobox"]')).toHaveLength(1);
        expect(
            container.querySelectorAll('[data-chart-type="column"]'),
        ).toHaveLength(2);
        expect(container.querySelector('table')?.textContent).toBe(
            filteredValues,
        );
    } finally {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    }
});

it('includes zero when every plotted value is negative or positive', () => {
    expect(accountingValueDomain([-100, -80])).toEqual([-100, 0]);
    expect(accountingValueDomain([20, 50])).toEqual([0, 50]);
});
