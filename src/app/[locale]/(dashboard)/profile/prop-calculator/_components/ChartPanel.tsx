'use client';

import { lazy, type ReactNode } from 'react';

import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { ChartSize } from '~/components/ChartSkeleton';
import { NearViewport } from '~/components/NearViewport';
import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';
import { ToolSectionId } from '~/lib/site/toolSectionIds';

import { PlotPlaceholder } from './charts/PlotPlaceholder';
import ChartTypeSelector, { EVAL_CHART_TYPES } from './ChartTypeSelector';
import { OUTDATED_CLASS } from './invalidInputs';
import { panelDescription } from './kpiDescriptions';
import PercentileBar from './PercentileBar';
import { PRINT_READY_AFTER_MS } from './printReady';
import { ToolSection } from './ToolSection';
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

const PayoutCountChartView = lazy(
    () => import('./charts/PayoutCountChartView'),
);

const NEAR_PX = 300;

interface ChartPanelProperties {
    accountSize: number;
    chartType: ChartType;
    evalDayCap: number;
    hasEval: boolean;
    isOutdated: boolean;
    onChartTypeChange: (next: ChartType) => void;
    result: null | SimOutputs;
    totalTrials: number;
}

const SUBTITLE_COUNTS: Record<ChartType, (result: SimOutputs) => number> = {
    [ChartType.DaysToPassHistogram]: (r) => r.daysToPassValues.length,
    [ChartType.Drawdown]: (r) => r.sampleDrawdownCurves.length,
    [ChartType.Equity]: (r) => r.sampleEquityCurves.length,
    [ChartType.FinalBalanceHistogram]: (r) => r.finalBalances.length,
    [ChartType.PassRate]: (r) => r.daysToPassValues.length,
    [ChartType.PayoutCount]: (r) => r.fundedPayoutValues.length,
};

const X_AXIS_KEY = {
    [ChartType.DaysToPassHistogram]: 'axis.daysToPass',
    [ChartType.Drawdown]: 'axis.tradingDay',
    [ChartType.Equity]: 'axis.tradingDay',
    [ChartType.FinalBalanceHistogram]: 'axis.finalBalance',
    [ChartType.PassRate]: 'axis.tradingDay',
    [ChartType.PayoutCount]: 'axis.payoutCount',
} as const satisfies Record<ChartType, string>;

export default function ChartPanel({
    accountSize,
    chartType: chosenType,
    evalDayCap,
    hasEval,
    isOutdated,
    onChartTypeChange,
    result,
    totalTrials,
}: ChartPanelProperties) {
    const chartType =
        hasEval || !EVAL_CHART_TYPES.has(chosenType)
            ? chosenType
            : ChartType.Equity;
    const { format, t } = useText('propTools');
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
        <ToolSection
            actions={
                <ChartTypeSelector
                    hasEval={hasEval}
                    onChange={onChartTypeChange}
                    value={chartType}
                />
            }
            contentClassName={isOutdated ? OUTDATED_CLASS : undefined}
            description={
                isOutdated ? (
                    t('results.outdated')
                ) : result === null ? (
                    <PendingSentence className="w-8" write={subtitle} />
                ) : SUBTITLE_COUNTS[chartType](result) === 0 ? (
                    t('chart.nothing')
                ) : (
                    subtitle(format.count(SUBTITLE_COUNTS[chartType](result)))
                )
            }
            id={ToolSectionId.Charts}
            info={panelDescription(pagesText, chartType)}
            isComputing={result === null}
            isPanel
            title={t('chart.heading')}
        >
            <NearViewport
                fallback={placeholder}
                idleAfterMs={PRINT_READY_AFTER_MS}
                margin={NEAR_PX}
            >
                {result === null
                    ? placeholder
                    : chartOf(chartType, result, evalDayCap, totalTrials)}
            </NearViewport>
            <ChartPercentiles
                accountSize={accountSize}
                chartType={chartType}
                result={result}
            />
        </ToolSection>
    );
}

function chartOf(
    chartType: ChartType,
    result: SimOutputs,
    evalDayCap: number,
    totalTrials: number,
): ReactNode {
    switch (chartType) {
        case ChartType.DaysToPassHistogram: {
            return <DaysToPassHistogramView result={result} />;
        }
        case ChartType.Drawdown: {
            return (
                <DrawdownCurveChartView
                    evalDayCap={evalDayCap}
                    result={result}
                />
            );
        }
        case ChartType.Equity: {
            return (
                <EquityCurveChartView evalDayCap={evalDayCap} result={result} />
            );
        }
        case ChartType.FinalBalanceHistogram: {
            return <FinalBalanceHistogramView result={result} />;
        }
        case ChartType.PassRate: {
            return (
                <PassRateByDayChartView
                    maxEvalDays={evalDayCap}
                    result={result}
                    totalTrials={totalTrials}
                />
            );
        }
        case ChartType.PayoutCount: {
            return <PayoutCountChartView result={result} />;
        }
    }
}

function ChartPercentiles({
    accountSize,
    chartType,
    result,
}: Pick<ChartPanelProperties, 'accountSize' | 'chartType' | 'result'>) {
    const { format, t } = useText('propTools');
    switch (chartType) {
        case ChartType.DaysToPassHistogram: {
            return result?.daysToPassValues.length === 0 ? null : (
                <PercentileBar
                    formatValue={format.days}
                    label={t(`chart.selector.${chartType}`)}
                    percentiles={
                        result === null
                            ? null
                            : {
                                  p5: result.daysToPassP5,
                                  p25: result.daysToPassP25,
                                  p50: result.daysToPassP50,
                                  p75: result.daysToPassP75,
                                  p95: result.daysToPassP95,
                              }
                    }
                />
            );
        }
        case ChartType.Drawdown:
        case ChartType.Equity:
        case ChartType.PassRate:
        case ChartType.PayoutCount: {
            return null;
        }
        case ChartType.FinalBalanceHistogram: {
            return (
                <PercentileBar
                    formatValue={format.compactCurrency}
                    label={t(`chart.selector.${chartType}`)}
                    percentiles={
                        result === null
                            ? null
                            : {
                                  p5: result.finalBalanceP5,
                                  p25: result.finalBalanceP25,
                                  p50: result.finalBalanceP50,
                                  p75: result.finalBalanceP75,
                                  p95: result.finalBalanceP95,
                              }
                    }
                    referenceLine={{
                        label: t('chart.startingBalance'),
                        value: accountSize,
                    }}
                />
            );
        }
    }
}
