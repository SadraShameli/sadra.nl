'use client';

import { ChartSize } from '~/components/ChartSkeleton';
import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';

import HistogramChartView from './HistogramChartView';

interface Properties {
    result: SimOutputs;
}

const BIN_COUNT = 20;

export default function DaysToPassHistogramView({ result }: Properties) {
    const { format, t } = useText('propToolPages.chart');
    return (
        <HistogramChartView
            barColor="var(--chart-1)"
            barLabel={t('series.passingTrials')}
            binCount={wholeDayBinCount(result.daysToPassValues)}
            emptyMessage={t('empty.noPassingTrials')}
            size={ChartSize.Tall}
            values={result.daysToPassValues}
            wrapperClassName="app-prop-calculator__days-to-pass-histogram"
            xAxisLabel={t('axis.daysToPass')}
            xAxisTickFormatter={(v) => format.fixed(v, 0)}
        />
    );
}

function wholeDayBinCount(days: readonly number[]): number {
    if (days.length === 0) return BIN_COUNT;
    const span = Math.max(...days) - Math.min(...days);
    return Math.min(BIN_COUNT, span + 1);
}
