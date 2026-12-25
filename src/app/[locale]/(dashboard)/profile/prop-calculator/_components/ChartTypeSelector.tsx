'use client';

import { useTranslations } from 'next-intl';
import { z } from 'zod';

import { ToolbarSelect } from '~/components/ui/toolbar-select';

import { ChartType } from './types';

const CHART_TYPES: readonly ChartType[] = [
    ChartType.Equity,
    ChartType.Drawdown,
    ChartType.PassRate,
    ChartType.FinalBalanceHistogram,
    ChartType.DaysToPassHistogram,
    ChartType.PayoutCount,
];

interface ChartTypeSelectorProperties {
    onChange: (next: ChartType) => void;
    value: ChartType;
}

export default function ChartTypeSelector({
    onChange,
    value,
}: ChartTypeSelectorProperties) {
    const t = useTranslations('propTools.chart');
    return (
        <ToolbarSelect
            label={t('label')}
            onValueChange={(v) => onChange(z.enum(ChartType).parse(v))}
            options={CHART_TYPES.map((type) => ({
                label: t(`selector.${type}`),
                value: type,
            }))}
            value={value}
        />
    );
}
