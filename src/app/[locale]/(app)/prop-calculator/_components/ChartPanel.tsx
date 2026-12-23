'use client';

import { FilterToolbar } from '~/components/FilterToolbar';
import { ToolPanel } from '~/components/ToolPanel';
import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';

import DaysToPassHistogramView from './charts/DaysToPassHistogramView';
import DrawdownCurveChartView from './charts/DrawdownCurveChartView';
import EquityCurveChartView from './charts/EquityCurveChartView';
import FinalBalanceHistogramView from './charts/FinalBalanceHistogramView';
import PassRateByDayChartView from './charts/PassRateByDayChartView';
import ChartTypeSelector from './ChartTypeSelector';
import { panelDescription } from './kpiDescriptions';
import { ChartType } from './types';

interface ChartPanelProperties {
    chartType: ChartType;
    maxEvalDays: number;
    onChartTypeChange: (next: ChartType) => void;
    result: SimOutputs;
    totalTrials: number;
}

const SUBTITLE_COUNTS: Record<ChartType, (result: SimOutputs) => number> = {
    [ChartType.DaysToPassHistogram]: (r) => r.daysToPassValues.length,
    [ChartType.Drawdown]: (r) => r.sampleEquityCurves.length,
    [ChartType.Equity]: (r) => r.sampleEquityCurves.length,
    [ChartType.FinalBalanceHistogram]: (r) => r.finalBalances.length,
    [ChartType.PassRate]: (r) => r.daysToPassValues.length,
};

export default function ChartPanel({
    chartType,
    maxEvalDays,
    onChartTypeChange,
    result,
    totalTrials,
}: ChartPanelProperties) {
    const { t } = useText('propTools');
    const pagesText = useText('propToolPages');
    return (
        <ToolPanel
            className="app-prop-calculator__chart-panel"
            description={t(`chart.subtitle.${chartType}`, {
                count: String(SUBTITLE_COUNTS[chartType](result)),
            })}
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

            {chartType === ChartType.Equity && (
                <EquityCurveChartView result={result} />
            )}
            {chartType === ChartType.Drawdown && (
                <DrawdownCurveChartView result={result} />
            )}
            {chartType === ChartType.PassRate && (
                <PassRateByDayChartView
                    maxEvalDays={maxEvalDays}
                    result={result}
                    totalTrials={totalTrials}
                />
            )}
            {chartType === ChartType.FinalBalanceHistogram && (
                <FinalBalanceHistogramView result={result} />
            )}
            {chartType === ChartType.DaysToPassHistogram && (
                <DaysToPassHistogramView result={result} />
            )}
        </ToolPanel>
    );
}
