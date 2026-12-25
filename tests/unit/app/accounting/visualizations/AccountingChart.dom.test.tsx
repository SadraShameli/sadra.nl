import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import type { AccountingChartPeriod } from '~/lib/accounting/visualization';

import {
    AccountingChart,
    type AccountingMetric,
    MetricKey,
    MetricStyle,
} from '~/app/[locale]/(dashboard)/profile/accounting/visualizations/_components/AccountingChart';
import { MetricUnit } from '~/app/[locale]/(dashboard)/profile/accounting/visualizations/_components/MetricValue';
import { SeriesLook } from '~/components/ui/chart/series-look';

interface ReturnPoint extends AccountingChartPeriod {
    readonly net: number;
    readonly rate: null | number;
    readonly soFar: number;
}

const POINTS: readonly ReturnPoint[] = [
    {
        from: '2026-01-01',
        label: 'Jan 2026',
        net: -125,
        rate: -0.25,
        soFar: -125,
        to: '2026-01-31',
    },
    {
        from: '2026-02-01',
        label: 'Feb 2026',
        net: 80,
        rate: null,
        soFar: -45,
        to: '2026-02-28',
    },
];

const METRICS: readonly AccountingMetric<ReturnPoint>[] = [
    {
        key: MetricKey.Net,
        label: 'Net',
        look: SeriesLook.Solid,
        style: MetricStyle.Bar,
        unit: MetricUnit.Euros,
        value: (point) => point.net,
    },
    {
        key: MetricKey.CumulativeNet,
        label: 'So far',
        look: SeriesLook.Dashed,
        style: MetricStyle.Line,
        unit: MetricUnit.Euros,
        value: (point) => point.soFar,
    },
];

const RETURN = {
    key: MetricKey.Return,
    label: 'Return',
    unit: MetricUnit.Percent,
    value: (point: ReturnPoint) => point.rate,
};

it('keeps the data and the chosen series when bars become lines', () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    const click = (text: string) => {
        const button = [...container.querySelectorAll('button')].find(
            ({ textContent }) => textContent.trim() === text,
        );
        if (button === undefined) throw new Error(`${text} is missing`);
        act(() => {
            button.click();
        });
        return button;
    };
    const chartType = () =>
        container.querySelector<HTMLElement>('[data-chart-type]')?.dataset
            .chartType;
    const tableText = () => container.querySelector('table')?.textContent;
    try {
        act(() => {
            root.render(
                <AccountingChart
                    description="Return over time"
                    metrics={METRICS}
                    points={POINTS}
                    tableMetrics={[RETURN]}
                    title="Returns"
                />,
            );
        });
        expect(chartType()).toBe('bar');
        const toggle = click('View data');
        expect(toggle.textContent).toBe('Hide data');
        const allValues = tableText();
        expect(allValues).toContain('-€125');
        expect(allValues).toContain('-25%');
        expect(allValues).toContain('Jan 2026');

        click('Lines');
        expect(chartType()).toBe('line');
        expect(tableText()).toBe(allValues);

        const net = click('Net');
        expect(net.getAttribute('aria-pressed')).toBe('false');
        expect(tableText()).not.toContain('€80');
        expect(tableText()).toContain('-25%');

        const soFar = click('So far');
        expect(net.getAttribute('aria-pressed')).toBe('true');
        expect(soFar.getAttribute('aria-pressed')).toBe('true');
        expect(tableText()).toBe(allValues);
    } finally {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    }
});
