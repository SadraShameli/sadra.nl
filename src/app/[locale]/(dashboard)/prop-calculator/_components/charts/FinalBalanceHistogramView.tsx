'use client';

import { ChartSize } from '~/components/ChartSkeleton';
import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';

import HistogramChartView from './HistogramChartView';

interface Properties {
    result: SimOutputs;
}

const BIN_COUNT = 30;

export default function FinalBalanceHistogramView({ result }: Properties) {
    const { format, t } = useText('propToolPages.chart');
    const startingBalance = result.accountSize;
    const targetBalance = result.accountSize + result.profitTarget;

    return (
        <HistogramChartView
            barColor="var(--chart-1)"
            barLabel={t('series.trials')}
            binCount={BIN_COUNT}
            emptyMessage={t('empty.noData')}
            referenceLines={[
                { id: 'start', label: t('line.start'), x: startingBalance },
                { id: 'target', label: t('line.target'), x: targetBalance },
            ]}
            size={ChartSize.Tall}
            values={result.finalBalances}
            wrapperClassName="app-prop-calculator__final-balance-histogram"
            xAxisLabel={t('axis.finalBalance')}
            xAxisTickFormatter={format.compactCurrency}
        />
    );
}
