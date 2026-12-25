'use client';

import { useMemo } from 'react';

import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';

import { evalEndDayOf } from './sampledPaths';
import { SampledPathsChart } from './SampledPathsChart';

interface Properties {
    result: SimOutputs;
}

export default function DrawdownCurveChartView({ result }: Properties) {
    const { t } = useText('propToolPages.chart');
    const { drawdownAmount, sampleEquityCurves } = result;
    const curves = useMemo(
        () => sampleEquityCurves.map((curve) => belowPeak(curve)),
        [sampleEquityCurves],
    );
    const limits = useMemo(
        () => [{ label: t('line.bustLimit'), y: -drawdownAmount }],
        [drawdownAmount, t],
    );
    return (
        <SampledPathsChart
            className="app-prop-calculator__drawdown-curve-chart"
            curves={curves}
            evalEndDay={evalEndDayOf(result)}
            hasZero
            limits={limits}
            medianLabel={t('series.medianDrawdown')}
            sampleLabel={t('series.sampleDrawdown')}
        />
    );
}

function belowPeak(curve: readonly number[]): number[] {
    let peak = -Infinity;
    return curve.map((value) => {
        peak = Math.max(peak, value);
        return value - peak;
    });
}
