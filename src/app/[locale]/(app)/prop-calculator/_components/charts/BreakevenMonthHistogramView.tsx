'use client';

import { ChartSize } from '~/components/ChartSkeleton';
import { useText } from '~/lib/i18n/useText';
import { type PortfolioTimelineResult } from '~/lib/prop-calculator/portfolioTimeline';

import HistogramChartView from './HistogramChartView';

interface Properties {
    result: PortfolioTimelineResult;
}

const BIN_COUNT = 20;

export default function BreakevenMonthHistogramView({ result }: Properties) {
    const { format, t } = useText('propToolPages.chart');
    return (
        <HistogramChartView
            barColor="var(--chart-1)"
            barLabel={t('series.trials')}
            binCount={BIN_COUNT}
            emptyMessage={t('empty.noBreakEven')}
            size={ChartSize.Tall}
            values={result.breakEvenMonthValues}
            wrapperClassName="app-prop-calculator__breakeven-month-histogram"
            xAxisLabel={t('axis.breakEvenMonth')}
            xAxisTickFormatter={(v) => format.fixed(v, 1)}
        />
    );
}
