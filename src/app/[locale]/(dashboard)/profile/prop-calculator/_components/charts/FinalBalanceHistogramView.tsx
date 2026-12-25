'use client';

import { useMemo } from 'react';

import { currencyTicks } from '~/components/ui/chart/tick-text';
import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';

import HistogramChartView from './HistogramChartView';

interface Properties {
    result: SimOutputs;
}

const MAX_BALANCE_BINS = 30;

export default function FinalBalanceHistogramView({ result }: Properties) {
    const { format, t } = useText('propToolPages.chart');
    const { accountSize, profitTarget } = result;
    const marks = useMemo(
        () => [
            { at: accountSize, id: 'start', label: t('line.start') },
            ...(profitTarget > 0
                ? [
                      {
                          at: accountSize + profitTarget,
                          id: 'target',
                          label: t('line.target'),
                      },
                  ]
                : []),
        ],
        [accountSize, profitTarget, t],
    );
    return (
        <HistogramChartView
            className="app-prop-calculator__final-balance-histogram"
            countLabel={t('series.trials')}
            emptyMessage={t('empty.noData')}
            marks={marks}
            maxBins={MAX_BALANCE_BINS}
            tickTextOf={(scale) => currencyTicks(format, scale)}
            values={result.finalBalances}
            xAxisLabel={t('axis.finalBalance')}
        />
    );
}
