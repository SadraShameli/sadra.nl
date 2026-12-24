'use client';

import { lazy, type ReactNode } from 'react';

import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { ChartSize } from '~/components/ChartSkeleton';
import { FilterToolbar } from '~/components/FilterToolbar';
import { NearViewport } from '~/components/NearViewport';
import { ToolPanel } from '~/components/ToolPanel';
import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';

import { PlotPlaceholder } from './charts/PlotPlaceholder';
import ChartTypeSelector from './ChartTypeSelector';
import { panelDescription } from './kpiDescriptions';
import { ChartType } from './types';

const DaysToPassHistogramView = lazy(
    () => import('./charts/DaysToPassHistogramView'),
);
const DrawdownCurveChartView = lazy(
    () => import('./charts/DrawdownCurveChartView'),
);
const EquityCurveChartView = lazy(
    () => import('./charts/EquityCurveChartView'),
);
const FinalBalanceHistogramView = lazy(
    () => import('./charts/FinalBalanceHistogramView'),
);
const PassRateByDayChartView = lazy(
    () => import('./charts/PassRateByDayChartView'),
);

const NEAR_PX = 300;

interface ChartPanelProperties {
    chartType: ChartType;
    maxEvalDays: number;
    onChartTypeChange: (next: ChartType) => void;
    result: null | SimOutputs;
    totalTrials: number;
}

const SUBTITLE_COUNTS: Record<ChartType, (result: SimOutputs) => number> = {
    [ChartType.DaysToPassHistogram]: (r) => r.daysToPassValues.length,
    [ChartType.Drawdown]: (r) => r.sampleEquityCurves.length,
    [ChartType.Equity]: (r) => r.sampleEquityCurves.length,
    [ChartType.FinalBalanceHistogram]: (r) => r.finalBalances.length,
    [ChartType.PassRate]: (r) => r.daysToPassValues.length,
};

const X_AXIS_KEY = {
    [ChartType.DaysToPassHistogram]: 'axis.daysToPass',
    [ChartType.Drawdown]: 'axis.tradingDay',
    [ChartType.Equity]: 'axis.tradingDay',
    [ChartType.FinalBalanceHistogram]: 'axis.finalBalance',
    [ChartType.PassRate]: 'axis.tradingDay',
} as const satisfies Record<ChartType, string>;

export default function ChartPanel({
    chartType,
    maxEvalDays,
    onChartTypeChange,
    result,
    totalTrials,
}: ChartPanelProperties) {
    const { t } = useText('propTools');
    const pagesText = useText('propToolPages');
    const chartText = useText('propToolPages.chart');
    const placeholder = (
        <PlotPlaceholder
            size={ChartSize.Tall}
            xAxisLabel={chartText.t(X_AXIS_KEY[chartType])}
        />
    );
    const subtitle = (count: string) =>
        t(`chart.subtitle.${chartType}`, { count });
    return (
        <ToolPanel
            className="app-prop-calculator__chart-panel"
            description={
                result === null ? (
                    <PendingSentence className="w-8" write={subtitle} />
                ) : (
                    subtitle(String(SUBTITLE_COUNTS[chartType](result)))
                )
            }
            info={panelDescription(pagesText, chartType)}
            title={t(`chart.title.${chartType}`)}
            titleAs="h3"
        >
            <FilterToolbar label={t('chart.options')}>
                <ChartTypeSelector
                    onChange={onChartTypeChange}
                    value={chartType}
                />
            </FilterToolbar>

            <NearViewport fallback={placeholder} margin={NEAR_PX}>
                {result === null
                    ? placeholder
                    : chartOf(chartType, result, maxEvalDays, totalTrials)}
            </NearViewport>
        </ToolPanel>
    );
}

function chartOf(
    chartType: ChartType,
    result: SimOutputs,
    maxEvalDays: number,
    totalTrials: number,
): ReactNode {
    switch (chartType) {
        case ChartType.DaysToPassHistogram: {
            return <DaysToPassHistogramView result={result} />;
        }
        case ChartType.Drawdown: {
            return <DrawdownCurveChartView result={result} />;
        }
        case ChartType.Equity: {
            return <EquityCurveChartView result={result} />;
        }
        case ChartType.FinalBalanceHistogram: {
            return <FinalBalanceHistogramView result={result} />;
        }
        case ChartType.PassRate: {
            return (
                <PassRateByDayChartView
                    maxEvalDays={maxEvalDays}
                    result={result}
                    totalTrials={totalTrials}
                />
            );
        }
    }
}
