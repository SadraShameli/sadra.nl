'use client';

import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';

import HistogramChartView from './HistogramChartView';

interface Properties {
    result: SimOutputs;
}

const MAX_DAY_BINS = 30;
const MAX_DAY_TICKS = 6;

export default function DaysToPassHistogramView({ result }: Properties) {
    const { format, t } = useText('propToolPages.chart');
    return (
        <HistogramChartView
            className="app-prop-calculator__days-to-pass-histogram"
            countLabel={t('series.passingTrials')}
            emptyMessage={t('empty.noPassingTrials')}
            isDiscrete
            maxBins={MAX_DAY_BINS}
            maxTicks={MAX_DAY_TICKS}
            tickTextOf={() => format.count}
            values={result.daysToPassValues}
            xAxisLabel={t('axis.daysToPass')}
        />
    );
}
