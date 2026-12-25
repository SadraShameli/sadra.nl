'use client';

import { ChartNoAxesColumn, ChevronDown } from 'lucide-react';
import { type ReactNode, useContext, useId, useState } from 'react';
import { ComposedChart } from 'recharts';

import type { TitleTag } from '~/components/ui/title-tag';
import type { AccountingChartPeriod } from '~/lib/accounting/visualization';

import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    CHART_MARGIN,
    ChartPeriodAxis,
    ChartValueAxis,
} from '~/components/ui/chart/chart-axes';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import {
    ChartArea,
    ChartBar,
    ChartLine,
    isDotted,
} from '~/components/ui/chart/chart-series';
import { ChartTooltip } from '~/components/ui/chart/chart-tooltip';
import {
    type SeriesLook,
    SeriesPatterns,
    SeriesShape,
    SeriesSwatch,
} from '~/components/ui/chart/series-look';
import {
    euroTicks,
    percentTicks,
    type TickText,
} from '~/components/ui/chart/tick-text';
import {
    alignedValueScales,
    type ValueScale,
    valueScaleOf,
} from '~/components/ui/chart/value-scale';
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
    readonly key: MetricKey;
    readonly label: string;
    readonly look: SeriesLook;
    readonly style: MetricStyle;
    readonly unit: MetricUnit;
    readonly value: (point: T) => null | number;
}

type ChartText = TextContext<'accounting.visualizations.chart'>;

type SeriesView = Exclude<TrendChartView, AccountingChartView.Default>;

type TrendChartView = Exclude<AccountingChartView, BreakdownOnlyChartView>;

const PRIMARY_AXIS_UNITS = [MetricUnit.Euros, MetricUnit.Count] as const;
const PERIOD_LABEL: keyof AccountingChartPeriod = 'label';
const DEFAULT_SERIES_TYPE: Readonly<Record<MetricStyle, SeriesView>> = {
    [MetricStyle.Bar]: AccountingChartView.Column,
    [MetricStyle.Line]: AccountingChartView.Line,
};

const SERIES_SHAPE: Readonly<Record<SeriesView, SeriesShape>> = {
    [AccountingChartView.Area]: SeriesShape.Line,
    [AccountingChartView.Column]: SeriesShape.Bar,
    [AccountingChartView.Dots]: SeriesShape.Dots,
    [AccountingChartView.Line]: SeriesShape.Line,
    [AccountingChartView.StepArea]: SeriesShape.Line,
    [AccountingChartView.StepLine]: SeriesShape.Line,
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
    type ChartRow = AccountingChartPeriod &
        Partial<Record<`${MetricKey}`, null | number>>;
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
    const patternPrefix = useId();
    const shapeOf = (metric: AccountingMetric<T>) =>
        SERIES_SHAPE[seriesViewOf(metric, chartType)];
    const config: ChartConfig = Object.fromEntries(
        visible.map((metric) => [
            metric.key,
            {
                label: metric.label,
                look: metric.look,
                shape: shapeOf(metric),
            },
        ]),
    );
    const chartRows = points.map((point) =>
        visible.reduce<ChartRow>(
            (row, metric) => ({ ...row, [metric.key]: metric.value(point) }),
            { from: point.from, label: point.label, to: point.to },
        ),
    );
    const valuesOf = (isPercent: boolean) =>
        visible
            .filter(({ unit }) => (unit === MetricUnit.Percent) === isPercent)
            .flatMap((metric) => points.map((point) => metric.value(point)));
    const isMixed = primaryUnit !== undefined && isPercentHasData;
    const [primaryScale, percentScale] = isMixed
        ? alignedValueScales(valuesOf(false), valuesOf(true))
        : [
              valueScaleOf(valuesOf(false), {
                  hasZero: true,
                  isWhole: primaryUnit === MetricUnit.Count,
              }),
              valueScaleOf(valuesOf(true), { hasZero: true }),
          ];
    const areaKey = visible[0]?.key;
    const unitOf = new Map<string, MetricUnit>(
        visible.map(({ key, unit }) => [key, unit]),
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
                    className="relative flex-wrap justify-start"
                    onValueChange={(next) => {
                        if (next.length > 0) setShown(next);
                    }}
                    size="sm"
                    type="multiple"
                    value={[...shown]}
                    variant="outline"
                >
                    <SeriesPatterns prefix={patternPrefix} />
                    {metrics.map((metric) => (
                        <ToggleGroupItem key={metric.key} value={metric.key}>
                            <SeriesSwatch
                                look={metric.look}
                                patternPrefix={patternPrefix}
                                shape={shapeOf(metric)}
                            />
                            {metric.label}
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
                    config={config}
                    data-chart-type={chartType}
                    hasLegend={false}
                    role="group"
                    size={size}
                >
                    <ComposedChart data={chartRows} margin={CHART_MARGIN}>
                        {primaryUnit !== undefined && (
                            <ChartValueAxis
                                axisId={primaryUnit}
                                scale={primaryScale}
                                text={tickTextOf(
                                    text,
                                    primaryUnit,
                                    primaryScale,
                                )}
                            />
                        )}
                        {hasPercent && (
                            <ChartValueAxis
                                axisId={MetricUnit.Percent}
                                hasGrid={primaryUnit === undefined}
                                scale={percentScale}
                                text={tickTextOf(
                                    text,
                                    MetricUnit.Percent,
                                    percentScale,
                                )}
                            />
                        )}
                        <ChartPeriodAxis dataKey={PERIOD_LABEL} />
                        <ChartTooltip<ChartRow>
                            axisId={primaryUnit ?? MetricUnit.Percent}
                            labelOf={({ from, to }) =>
                                format.dateRange(from, to)
                            }
                            valueText={(value, key) =>
                                formatMetric(
                                    text,
                                    unitOf.get(key) ?? MetricUnit.Euros,
                                    value,
                                )
                            }
                        />
                        {visible.map((metric) =>
                            renderSeries(
                                metric,
                                seriesViewOf(metric, chartType),
                                points.length,
                                metric.key === areaKey,
                            ),
                        )}
                    </ComposedChart>
                </ChartContainer>
            ) : (
                <ChartEmpty
                    icon={ChartNoAxesColumn}
                    size={size}
                    title={t('returnUnavailable')}
                />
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
    { key, unit }: AccountingMetric<T>,
    view: SeriesView,
    pointCount: number,
    isFilled: boolean,
) {
    const props = { axisId: unit, dataKey: key };
    const hasDots = isDotted(pointCount);
    switch (view) {
        case AccountingChartView.Area:
        case AccountingChartView.StepArea: {
            const type =
                view === AccountingChartView.Area ? 'linear' : 'stepAfter';
            return isFilled ? (
                <ChartArea
                    {...props}
                    baseValue={0}
                    hasDots={hasDots}
                    key={key}
                    type={type}
                />
            ) : (
                <ChartLine {...props} hasDots={hasDots} key={key} type={type} />
            );
        }
        case AccountingChartView.Column: {
            return <ChartBar {...props} key={key} />;
        }
        case AccountingChartView.Dots: {
            return <ChartLine {...props} hasDots hasStroke={false} key={key} />;
        }
        case AccountingChartView.Line: {
            return <ChartLine {...props} hasDots={hasDots} key={key} />;
        }
        case AccountingChartView.StepLine: {
            return (
                <ChartLine
                    {...props}
                    hasDots={hasDots}
                    key={key}
                    type="stepAfter"
                />
            );
        }
    }
}

function seriesViewOf<T extends AccountingChartPeriod>(
    { style, unit }: AccountingMetric<T>,
    selected: TrendChartView,
): SeriesView {
    if (selected === AccountingChartView.Default) {
        return DEFAULT_SERIES_TYPE[style];
    }
    return selected === AccountingChartView.Column &&
        unit === MetricUnit.Percent
        ? AccountingChartView.Line
        : selected;
}

function tickTextOf(
    { format }: ChartText,
    unit: MetricUnit,
    scale: ValueScale,
): TickText {
    switch (unit) {
        case MetricUnit.Count: {
            return format.count;
        }
        case MetricUnit.Euros: {
            return euroTicks(format, scale);
        }
        case MetricUnit.Percent: {
            return percentTicks(format, scale);
        }
    }
}
