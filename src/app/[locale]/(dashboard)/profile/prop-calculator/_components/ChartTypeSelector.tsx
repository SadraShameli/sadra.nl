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

export const EVAL_CHART_TYPES: ReadonlySet<ChartType> = new Set([
    ChartType.DaysToPassHistogram,
    ChartType.PassRate,
]);

interface ChartTypeSelectorProperties {
    hasEval: boolean;
    onChange: (next: ChartType) => void;
    value: ChartType;
}

export default function ChartTypeSelector({
    hasEval,
    onChange,
    value,
}: ChartTypeSelectorProperties) {
    const t = useTranslations('propTools.chart');
    return (
        <ToolbarSelect
            label={t('label')}
            onValueChange={(v) => onChange(z.enum(ChartType).parse(v))}
            options={CHART_TYPES.filter(
                (type) => hasEval || !EVAL_CHART_TYPES.has(type),
            ).map((type) => ({
                label: t(`selector.${type}`),
                value: type,
            }))}
            value={value}
        />
    );
}
