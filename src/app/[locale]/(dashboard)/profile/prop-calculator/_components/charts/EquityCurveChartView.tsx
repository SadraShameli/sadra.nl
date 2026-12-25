'use client';

import { useMemo } from 'react';

import { SeriesLook } from '~/components/ui/chart/series-look';
import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';

import { evalEndOf } from './sampledPaths';
import { SampledPathsChart } from './SampledPathsChart';

interface Properties {
    evalDayCap: number;
    result: SimOutputs;
}

export default function EquityCurveChartView({
    evalDayCap,
    result,
}: Properties) {
    const { t } = useText('propToolPages.chart');
    const { accountSize, initialThreshold, profitTarget } = result;
    const limits = useMemo(
        () => [
            ...(profitTarget > 0
                ? [
                      {
                          label: t('line.target'),
                          look: SeriesLook.Dashed,
                          y: accountSize + profitTarget,
                      },
                  ]
                : []),
            {
                label: t('line.drawdown'),
                look: SeriesLook.Dotted,
                y: initialThreshold,
            },
        ],
        [accountSize, initialThreshold, profitTarget, t],
    );
    return (
        <SampledPathsChart
            className="app-prop-calculator__equity-curve-chart"
            curves={result.sampleEquityCurves}
            evalEnd={evalEndOf(result, evalDayCap)}
            limits={limits}
            medianLabel={t('series.medianPath')}
            sampleLabel={t('series.samplePath')}
        />
    );
}
