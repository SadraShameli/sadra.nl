'use client';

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

export type BreakdownOnlyChartView =
    | AccountingChartView.Donut
    | AccountingChartView.HorizontalBar
    | AccountingChartView.Pie;

interface ChartViewGroup {
    readonly hint?: string;
    readonly label: string;
    readonly options: readonly ChartViewOption[];
}

interface ChartViewOption {
    readonly label: string;
    readonly value: AccountingChartView;
}

const BREAKDOWN_TYPES: readonly {
    label: string;
    value: BreakdownOnlyChartView;
}[] = [
    { label: 'Horizontal bar', value: AccountingChartView.HorizontalBar },
    { label: 'Pie', value: AccountingChartView.Pie },
    { label: 'Donut', value: AccountingChartView.Donut },
];

const CHART_TYPES: readonly ChartViewGroup[] = [
    {
        label: 'All charts',
        options: [
            { label: 'Default', value: AccountingChartView.Default },
            { label: 'Column', value: AccountingChartView.Column },
        ],
    },
    {
        hint: 'Applies to trend charts. Breakdowns use ranked lists.',
        label: 'Trends',
        options: [
            { label: 'Line', value: AccountingChartView.Line },
            { label: 'Stepped line', value: AccountingChartView.StepLine },
            { label: 'Area', value: AccountingChartView.Area },
            { label: 'Stepped area', value: AccountingChartView.StepArea },
            { label: 'Dots', value: AccountingChartView.Dots },
        ],
    },
    {
        hint: 'Applies to breakdowns. Trend charts use their defaults.',
        label: 'Breakdowns',
        options: BREAKDOWN_TYPES,
    },
];
const CHART_OPTIONS = CHART_TYPES.flatMap(({ options }) => options);
const chartViewSchema = z.enum(AccountingChartView);

export function AccountingChartTypeSelect({
    onChange,
    value,
}: {
    readonly onChange: (value: AccountingChartView) => void;
    readonly value: AccountingChartView;
}) {
    const id = useId();
    const hintId = `${id}-hint`;
    const hint =
        CHART_TYPES.find(({ options }) =>
            options.some((option) => option.value === value),
        )?.hint ?? 'Applies to all charts.';
    const selected = CHART_OPTIONS.find((option) => option.value === value);
    return (
        <div className="flex min-w-0 flex-col gap-1">
            <Label className={FILTER_LABEL_CLASS} htmlFor={id}>
                Chart type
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
                    <SelectValue>{selected?.label}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                    {CHART_TYPES.map(({ label, options }) => (
                        <SelectGroup key={label}>
                            <SelectLabel>{label}</SelectLabel>
                            {options.map((option) => (
                                <SelectItem
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    ))}
                </SelectContent>
            </Select>
            <p className="sr-only" id={hintId}>
                {hint}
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
    return BREAKDOWN_TYPES.some(({ value }) => value === view);
}
