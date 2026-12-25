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

export default function DrawdownCurveChartView({
    evalDayCap,
    result,
}: Properties) {
    const { t } = useText('propToolPages.chart');
    const { drawdownAmount, sampleDrawdownCurves } = result;
    const limits = useMemo(
        () => [
            {
                label: t('line.bustLimit'),
                look: SeriesLook.Dashed,
                y: -drawdownAmount,
            },
        ],
        [drawdownAmount, t],
    );
    return (
        <SampledPathsChart
            className="app-prop-calculator__drawdown-curve-chart"
            curves={sampleDrawdownCurves}
            evalEnd={evalEndOf(result, evalDayCap)}
            hasZero
            limits={limits}
            medianLabel={t('series.medianDrawdown')}
            sampleLabel={t('series.sampleDrawdown')}
        />
    );
}
