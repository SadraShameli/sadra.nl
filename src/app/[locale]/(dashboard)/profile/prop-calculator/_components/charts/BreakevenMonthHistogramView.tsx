'use client';

import { useMemo } from 'react';

import { ChartSize } from '~/components/ChartSkeleton';
import { useText } from '~/lib/i18n/useText';
import { type PortfolioTimelineResult } from '~/lib/prop-calculator/portfolioTimeline';

import HistogramChartView from './HistogramChartView';

interface Properties {
    result: PortfolioTimelineResult;
}

const MAX_MONTH_BINS = 24;
const MAX_MONTH_TICKS = 6;

export default function BreakevenMonthHistogramView({ result }: Properties) {
    const { format, t } = useText('propToolPages.chart');
    const months = useMemo(
        () =>
            result.breakEvenMonthValues.map((month) =>
                Math.max(1, Math.ceil(month)),
            ),
        [result.breakEvenMonthValues],
    );
    return (
        <HistogramChartView
            className="app-prop-calculator__breakeven-month-histogram"
            countLabel={t('series.trials')}
            emptyMessage={t('empty.noBreakEven')}
            isDiscrete
            maxBins={MAX_MONTH_BINS}
            maxTicks={MAX_MONTH_TICKS}
            size={ChartSize.Standard}
            tickTextOf={() => format.count}
            values={months}
            xAxisLabel={t('axis.breakEvenMonth')}
        />
    );
}
