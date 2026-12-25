'use client';

import { useMemo } from 'react';

import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';

import { evalEndDayOf } from './sampledPaths';
import { SampledPathsChart } from './SampledPathsChart';

interface Properties {
    result: SimOutputs;
}

export default function EquityCurveChartView({ result }: Properties) {
    const { t } = useText('propToolPages.chart');
    const { accountSize, initialThreshold, profitTarget } = result;
    const limits = useMemo(
        () => [
            { label: t('line.target'), y: accountSize + profitTarget },
            { label: t('line.drawdown'), y: initialThreshold },
        ],
        [accountSize, initialThreshold, profitTarget, t],
    );
    return (
        <SampledPathsChart
            className="app-prop-calculator__equity-curve-chart"
            curves={result.sampleEquityCurves}
            evalEndDay={evalEndDayOf(result)}
            limits={limits}
            medianLabel={t('series.medianPath')}
            sampleLabel={t('series.samplePath')}
        />
    );
}
