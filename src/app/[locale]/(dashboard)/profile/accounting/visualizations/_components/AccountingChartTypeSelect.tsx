'use client';

import { useTranslations } from 'next-intl';
import { createContext, useId } from 'react';
import { type NumberDomain } from 'recharts';
import { z } from 'zod';

import {
    FILTER_CONTROL_CLASS,
    FILTER_FIELD_WIDTH,
    FILTER_LABEL_CLASS,
} from '~/components/ui/filter-control';
import { Label } from '~/components/ui/label';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { cn } from '~/lib/utilities';

export enum AccountingChartView {
    Area = 'area',
    Column = 'column',
    Default = 'default',
    Donut = 'donut',
    Dots = 'dots',
    HorizontalBar = 'bar',
    Line = 'line',
    Pie = 'pie',
    StepArea = 'step-area',
    StepLine = 'step-line',
}

export const AccountingChartViewContext = createContext(
    AccountingChartView.Default,
);

enum ChartViewGroup {
    All = 'all',
    Breakdowns = 'breakdowns',
    Trends = 'trends',
}

export type BreakdownOnlyChartView =
    | AccountingChartView.Donut
    | AccountingChartView.HorizontalBar
    | AccountingChartView.Pie;

const BREAKDOWN_VIEWS: readonly BreakdownOnlyChartView[] = [
    AccountingChartView.HorizontalBar,
    AccountingChartView.Pie,
    AccountingChartView.Donut,
];

const CHART_VIEWS: readonly {
    readonly group: ChartViewGroup;
    readonly views: readonly AccountingChartView[];
}[] = [
    {
        group: ChartViewGroup.All,
        views: [AccountingChartView.Default, AccountingChartView.Column],
    },
    {
        group: ChartViewGroup.Trends,
        views: [
            AccountingChartView.Line,
            AccountingChartView.StepLine,
            AccountingChartView.Area,
            AccountingChartView.StepArea,
            AccountingChartView.Dots,
        ],
    },
    { group: ChartViewGroup.Breakdowns, views: BREAKDOWN_VIEWS },
];
const chartViewSchema = z.enum(AccountingChartView);

export function AccountingChartTypeSelect({
    onChange,
    value,
}: {
    readonly onChange: (value: AccountingChartView) => void;
    readonly value: AccountingChartView;
}) {
    const t = useTranslations('accounting.visualizations.chartTypes');
    const id = useId();
    const hintId = `${id}-hint`;
    const activeGroup =
        CHART_VIEWS.find(({ views }) => views.includes(value))?.group ??
        ChartViewGroup.All;
    return (
        <div className="flex min-w-0 flex-col gap-1">
            <Label className={FILTER_LABEL_CLASS} htmlFor={id}>
                {t('label')}
            </Label>
            <Select
                onValueChange={(candidate) => {
                    onChange(chartViewSchema.parse(candidate));
                }}
                value={value}
            >
                <SelectTrigger
                    aria-describedby={hintId}
                    className={cn(FILTER_CONTROL_CLASS, FILTER_FIELD_WIDTH)}
                    id={id}
                >
                    <SelectValue>{t(`views.${value}`)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                    {CHART_VIEWS.map(({ group, views }) => (
                        <SelectGroup key={group}>
                            <SelectLabel>{t(`groups.${group}`)}</SelectLabel>
                            {views.map((view) => (
                                <SelectItem key={view} value={view}>
                                    {t(`views.${view}`)}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    ))}
                </SelectContent>
            </Select>
            <p className="sr-only" id={hintId}>
                {t(`hints.${activeGroup}`)}
            </p>
        </div>
    );
}

export function accountingValueDomain([
    minimum,
    maximum,
]: NumberDomain): NumberDomain {
    return [Math.min(0, minimum), Math.max(0, maximum)];
}

export function isBreakdownOnlyChartView(
    view: AccountingChartView,
): view is BreakdownOnlyChartView {
    return BREAKDOWN_VIEWS.some((candidate) => candidate === view);
}
