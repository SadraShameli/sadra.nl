'use client';

import { ChevronDown } from 'lucide-react';
import { type ReactNode, useContext, useId, useState } from 'react';
import {
    Area,
    Bar,
    CartesianGrid,
    ComposedChart,
    Line,
    ReferenceLine,
    XAxis,
    YAxis,
} from 'recharts';

import type { TitleTag } from '~/components/ui/title-tag';
import type { AccountingChartPeriod } from '~/lib/accounting/visualization';

import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import {
    CHART_BAR_PROPS,
    CHART_REFERENCE_LINE_PROPS,
    CHART_STROKE_WIDTH,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '~/components/ui/chart';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '~/components/ui/collapsible';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
    TableRowHeader,
} from '~/components/ui/table';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';

import {
    AccountingChartView,
    AccountingChartViewContext,
    accountingValueDomain,
    type BreakdownOnlyChartView,
    isBreakdownOnlyChartView,
} from './AccountingChartTypeSelect';

export enum MetricKey {
    Cash = 'cash',
    Count = 'count',
    CumulativeIncome = 'cumulativeIncome',
    CumulativeNet = 'cumulativeNet',
    CumulativeReturn = 'cumulativeReturn',
    CumulativeSpending = 'cumulativeSpending',
    Income = 'income',
    Net = 'net',
    ProfitLoss = 'profitLoss',
    Purchases = 'purchases',
    Received = 'received',
    Return = 'returnOnSpend',
    Sales = 'sales',
    Sent = 'sent',
    Spending = 'spending',
}

export enum MetricStyle {
    Bar = 'bar',
    Line = 'line',
}

export enum MetricUnit {
    Count = 'count',
    Euros = 'euros',
    Percent = 'percent',
}

export interface AccountingMetric<T extends AccountingChartPeriod> {
    readonly color: string;
    readonly key: MetricKey;
    readonly label: string;
    readonly style: MetricStyle;
    readonly unit: MetricUnit;
    readonly value: (point: T) => null | number;
}

type ChartRow = AccountingChartPeriod &
    Partial<Record<`${MetricKey}`, null | number>>;

type ChartText = TextContext<'accounting.visualizations.chart'>;

type TrendChartView = Exclude<AccountingChartView, BreakdownOnlyChartView>;

const PRIMARY_AXIS_UNITS = [MetricUnit.Euros, MetricUnit.Count] as const;
const PERIOD_LABEL: keyof AccountingChartPeriod = 'label';
const AREA_FILL_OPACITY = 0.14;
const SERIES_DOT_RADIUS = 3;
const DEFAULT_SERIES_TYPE: Readonly<
    Record<MetricStyle, Exclude<TrendChartView, AccountingChartView.Default>>
> = {
    [MetricStyle.Bar]: AccountingChartView.Column,
    [MetricStyle.Line]: AccountingChartView.Line,
};

export function AccountingChart<T extends AccountingChartPeriod>({
    actions,
    description,
    metrics,
    points,
    size = ChartSize.Standard,
    title,
    titleAs,
}: {
    readonly actions?: ReactNode;
    readonly description: string;
    readonly metrics: readonly AccountingMetric<T>[];
    readonly points: readonly T[];
    readonly size?: ChartSize;
    readonly title: string;
    readonly titleAs?: TitleTag;
}) {
    const text = useText('accounting.visualizations.chart');
    const { format, t } = text;
    const isPending = useIsPagePending();
    const headingId = useId();
    const descriptionId = useId();
    const preference = useContext(AccountingChartViewContext);
    const chartType = isBreakdownOnlyChartView(preference)
        ? AccountingChartView.Default
        : preference;
    const [shown, setShown] = useState<readonly string[]>(() =>
        metrics.map(({ key }) => key),
    );
    const visible = metrics.filter(({ key }) => shown.includes(key));
    const primaryUnit = PRIMARY_AXIS_UNITS.find((unit) =>
        visible.some((metric) => metric.unit === unit),
    );
    const hasPercent = visible.some(
        (metric) => metric.unit === MetricUnit.Percent,
    );
    const isPercentHasData = visible.some(
        (metric) =>
            metric.unit === MetricUnit.Percent &&
            points.some((point) => metric.value(point) !== null),
    );
    const hasChart = primaryUnit !== undefined || isPercentHasData;
    const config: ChartConfig = Object.fromEntries(
        metrics.map(({ color, key, label }) => [key, { color, label }]),
    );
    const chartRows = points.map((point) =>
        visible.reduce<ChartRow>(
            (row, metric) => ({ ...row, [metric.key]: metric.value(point) }),
            { from: point.from, label: point.label, to: point.to },
        ),
    );

    return (
        <ToolPanel
            actions={actions}
            description={<span id={descriptionId}>{description}</span>}
            title={title}
            titleAs={titleAs}
            titleId={headingId}
        >
            {metrics.length > 1 && (
                <ToggleGroup
                    aria-label={t('seriesOf', { title })}
                    className="flex-wrap justify-start"
                    onValueChange={(next) => {
                        if (next.length > 0) setShown(next);
                    }}
                    size="sm"
                    type="multiple"
                    value={[...shown]}
                    variant="outline"
                >
                    {metrics.map(({ color, key, label }) => (
                        <ToggleGroupItem key={key} value={key}>
                            <span
                                aria-hidden
                                className="size-2 rounded-full"
                                style={{ backgroundColor: color }}
                            />
                            {label}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            )}
            {isPending ? (
                <ChartSkeleton size={size} />
            ) : hasChart ? (
                <ChartContainer
                    aria-describedby={descriptionId}
                    aria-labelledby={headingId}
                    className="border-0 px-1 sm:px-3"
                    config={config}
                    data-chart-type={chartType}
                    role="group"
                    size={size}
                >
                    <ComposedChart accessibilityLayer data={chartRows}>
                        <CartesianGrid
                            stroke="var(--line-strong)"
                            vertical={false}
                        />
                        <XAxis
                            {...CHART_X_AXIS_PROPS}
                            dataKey={PERIOD_LABEL}
                            minTickGap={20}
                        />
                        {primaryUnit !== undefined && (
                            <YAxis
                                {...CHART_Y_AXIS_PROPS}
                                allowDecimals={primaryUnit === MetricUnit.Euros}
                                domain={accountingValueDomain}
                                tickFormatter={
                                    primaryUnit === MetricUnit.Euros
                                        ? (value: number) =>
                                              Number.isSafeInteger(value)
                                                  ? format.wholeEuros(value)
                                                  : format.euros(value)
                                        : format.count
                                }
                                yAxisId={primaryUnit}
                            />
                        )}
                        {hasPercent && (
                            <YAxis
                                {...CHART_Y_AXIS_PROPS}
                                domain={accountingValueDomain}
                                hide={!isPercentHasData}
                                orientation={
                                    primaryUnit === undefined ? 'left' : 'right'
                                }
                                tickFormatter={(value: number) =>
                                    format.percent(value, 0)
                                }
                                yAxisId={MetricUnit.Percent}
                            />
                        )}
                        <ReferenceLine
                            {...CHART_REFERENCE_LINE_PROPS}
                            y={0}
                            yAxisId={primaryUnit ?? MetricUnit.Percent}
                        />
                        <ChartTooltip
                            content={
                                <ChartTooltipContent
                                    formatter={(
                                        value: unknown,
                                        name: unknown,
                                    ) => {
                                        const metric = visible.find(
                                            ({ label }) => label === name,
                                        );
                                        return metric === undefined ? null : (
                                            <span className="flex w-full justify-between gap-3">
                                                <span>{metric.label}</span>
                                                <span className="font-mono tabular-nums">
                                                    {formatMetric(
                                                        text,
                                                        metric.unit,
                                                        typeof value ===
                                                            'number'
                                                            ? value
                                                            : null,
                                                    )}
                                                </span>
                                            </span>
                                        );
                                    }}
                                />
                            }
                        />
                        {visible.map((metric) =>
                            renderSeries(metric, chartType, chartRows),
                        )}
                    </ComposedChart>
                </ChartContainer>
            ) : (
                <p className="text-sm text-muted-foreground">
                    {t('returnUnavailable')}
                </p>
            )}
            <Collapsible>
                <CollapsibleTrigger asChild>
                    <Button
                        aria-label={t('viewDataFor', { title })}
                        size="sm"
                        type="button"
                        variant="outline"
                    >
                        {t('viewData')}
                        <ChevronDown aria-hidden className="size-4" />
                    </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="pt-3">
                    <Table
                        containerProps={{
                            'aria-label': t('dataOf', { title }),
                            role: 'region',
                            tabIndex: 0,
                        }}
                    >
                        <TableCaption className="sr-only">{title}</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead scope="col">{t('period')}</TableHead>
                                {visible.map(({ key, label }) => (
                                    <TableHead
                                        className="text-right"
                                        key={key}
                                        scope="col"
                                    >
                                        {label}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {chartRows.map(({ from, to, ...values }) => (
                                <TableRow key={from}>
                                    <TableRowHeader className="whitespace-nowrap">
                                        {format.dateRange(from, to)}
                                    </TableRowHeader>
                                    {visible.map(({ key, unit }) => (
                                        <TableCell
                                            className="text-right whitespace-nowrap tabular-nums"
                                            key={key}
                                        >
                                            {formatMetric(
                                                text,
                                                unit,
                                                values[key] ?? null,
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CollapsibleContent>
            </Collapsible>
        </ToolPanel>
    );
}

export function formatMetric(
    { format, t }: ChartText,
    unit: MetricUnit,
    value: null | number,
): string {
    if (value === null) return t('unavailable');
    switch (unit) {
        case MetricUnit.Count: {
            return format.count(value);
        }
        case MetricUnit.Euros: {
            return format.euros(value);
        }
        case MetricUnit.Percent: {
            return format.percent(value);
        }
    }
}

function renderSeries<T extends AccountingChartPeriod>(
    { color, key, label, style, unit }: AccountingMetric<T>,
    selected: TrendChartView,
    rows: readonly ChartRow[],
) {
    const chartType =
        selected === AccountingChartView.Default
            ? DEFAULT_SERIES_TYPE[style]
            : selected;
    const props = { dataKey: key, name: label, yAxisId: unit };
    if (chartType === AccountingChartView.Column) {
        return (
            <Bar<ChartRow, null | number | undefined>
                {...CHART_BAR_PROPS}
                {...props}
                fill={color}
                key={key}
            />
        );
    }

    const dot =
        chartType === AccountingChartView.Dots ||
        unit === MetricUnit.Percent ||
        rows.length === 1 ||
        rows.some((row) => row[key] === null)
            ? { fill: color, r: SERIES_DOT_RADIUS }
            : false;
    const curveProps = {
        ...props,
        connectNulls: false,
        dot,
        isAnimationActive: false,
        stroke: color,
        strokeDasharray: unit === MetricUnit.Percent ? '5 4' : undefined,
        strokeWidth: CHART_STROKE_WIDTH,
    };
    if (
        chartType === AccountingChartView.Area ||
        chartType === AccountingChartView.StepArea
    ) {
        return (
            <Area<ChartRow, null | number | undefined>
                {...curveProps}
                baseValue={0}
                fill={color}
                fillOpacity={AREA_FILL_OPACITY}
                key={key}
                type={
                    chartType === AccountingChartView.StepArea
                        ? 'stepAfter'
                        : 'linear'
                }
            />
        );
    }

    return (
        <Line<ChartRow, null | number | undefined>
            {...curveProps}
            key={key}
            strokeWidth={
                chartType === AccountingChartView.Dots ? 0 : CHART_STROKE_WIDTH
            }
            type={
                chartType === AccountingChartView.StepLine
                    ? 'stepAfter'
                    : 'linear'
            }
        />
    );
}
