'use client';

import { ChartNoAxesColumn, ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';
import { ComposedChart } from 'recharts';

import type { AccountingChartPeriod } from '~/lib/accounting/visualization';

import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
import { SegmentedSwitch } from '~/components/dashboard';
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
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
} from '~/components/ui/data-table';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { useDoesMediaMatch } from '~/components/useDoesMediaMatch';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

import { formatMetric, MetricUnit, MetricValue } from './MetricValue';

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

export interface AccountingMetric<T extends AccountingChartPeriod> {
    readonly key: MetricKey;
    readonly label: string;
    readonly look: SeriesLook;
    readonly style: MetricStyle;
    readonly unit: MetricUnit;
    readonly value: (point: T) => null | number;
}

type ChartRow = AccountingChartPeriod &
    Partial<Record<`${MetricKey}`, null | number>>;

type MetricColumn = Pick<
    AccountingMetric<AccountingChartPeriod>,
    'key' | 'label' | 'unit'
>;

const PRIMARY_AXIS_UNITS = [MetricUnit.Euros, MetricUnit.Count] as const;
const WIDE_SCREEN = '(width >= 768px)';
const BAR_GAP = 4;
const NARROW_BAR_GAP = 1;
const PERIOD_LABEL: keyof AccountingChartPeriod = 'label';
const PERIOD_START: keyof AccountingChartPeriod = 'from';
const SERIES_SHAPE: Readonly<Record<MetricStyle, SeriesShape>> = {
    [MetricStyle.Bar]: SeriesShape.Bar,
    [MetricStyle.Line]: SeriesShape.Line,
};

export function AccountingChart<T extends AccountingChartPeriod>({
    description,
    metrics,
    points,
    size = ChartSize.Standard,
    title,
}: {
    readonly description: string;
    readonly metrics: readonly AccountingMetric<T>[];
    readonly points: readonly T[];
    readonly size?: ChartSize;
    readonly title: string;
}) {
    const { format, t } = useText('accounting.visualizations.chart');
    const isPending = useIsPagePending();
    const headingId = useId();
    const descriptionId = useId();
    const patternPrefix = useId();
    const allKeys = metrics.map(({ key }) => key);
    const isWide = useDoesMediaMatch(WIDE_SCREEN);
    const [chosen, setChosen] = useState<null | readonly string[]>(null);
    const [style, setStyle] = useState(MetricStyle.Bar);
    const styleOf = (metric: AccountingMetric<T>) =>
        style === MetricStyle.Line ? MetricStyle.Line : metric.style;
    const shapeOf = (metric: AccountingMetric<T>) =>
        SERIES_SHAPE[styleOf(metric)];
    const hasBars = metrics.some((metric) => metric.style === MetricStyle.Bar);
    const shown =
        chosen ??
        (isPending || isWide || !hasBars
            ? allKeys
            : metrics
                  .filter((metric) => metric.style === MetricStyle.Bar)
                  .map(({ key }) => key));
    const visible = metrics.filter(({ key }) => shown.includes(key));
    const primaryUnit = PRIMARY_AXIS_UNITS.find((unit) =>
        visible.some((metric) => metric.unit === unit),
    );
    const isPercentHasData = visible.some(
        (metric) =>
            metric.unit === MetricUnit.Percent &&
            points.some((point) => metric.value(point) !== null),
    );
    const hasChart = primaryUnit !== undefined || isPercentHasData;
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
    const unitOf = new Map<string, MetricUnit>(
        visible.map(({ key, unit }) => [key, unit]),
    );

    return (
        <ToolPanel
            actions={
                hasBars ? (
                    <SegmentedSwitch
                        label={t('styleOf', { title })}
                        onValueChange={setStyle}
                        options={[
                            { label: t('bars'), value: MetricStyle.Bar },
                            { label: t('lines'), value: MetricStyle.Line },
                        ]}
                        value={style}
                    />
                ) : undefined
            }
            description={<span id={descriptionId}>{description}</span>}
            title={title}
            titleId={headingId}
        >
            {metrics.length > 1 && (
                <ToggleGroup
                    aria-label={t('seriesOf', { title })}
                    className="relative grid w-full grid-cols-2 gap-x-2 gap-y-0 md:-ml-2 md:flex md:w-auto md:flex-wrap md:justify-start"
                    onValueChange={(next) =>
                        setChosen(next.length > 0 ? next : allKeys)
                    }
                    size="sm"
                    type="multiple"
                    value={[...shown]}
                    variant="bare"
                >
                    <SeriesPatterns prefix={patternPrefix} />
                    {metrics.map((metric) => (
                        <ToggleGroupItem
                            className="justify-start px-0 text-left text-xs font-normal whitespace-normal text-ink hover:text-ink data-[state=off]:opacity-50 md:px-2"
                            key={metric.key}
                            value={metric.key}
                        >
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
                    data-chart-type={style}
                    hasLegend={false}
                    role="group"
                    size={size}
                >
                    <ComposedChart
                        barGap={isWide ? BAR_GAP : NARROW_BAR_GAP}
                        data={chartRows}
                        margin={CHART_MARGIN}
                    >
                        {primaryUnit !== undefined && (
                            <ChartValueAxis
                                axisId={primaryUnit}
                                scale={primaryScale}
                                text={tickTextOf(
                                    format,
                                    primaryUnit,
                                    primaryScale,
                                )}
                            />
                        )}
                        {unitOf.values().some(isPercentUnit) && (
                            <ChartValueAxis
                                axisId={MetricUnit.Percent}
                                hasGrid={primaryUnit === undefined}
                                scale={percentScale}
                                text={tickTextOf(
                                    format,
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
                                    format,
                                    unitOf.get(key) ?? MetricUnit.Euros,
                                    value,
                                )
                            }
                        />
                        {visible.map((metric) =>
                            styleOf(metric) === MetricStyle.Bar ? (
                                <ChartBar
                                    axisId={metric.unit}
                                    dataKey={metric.key}
                                    key={metric.key}
                                />
                            ) : (
                                <ChartLine
                                    axisId={metric.unit}
                                    dataKey={metric.key}
                                    hasDots={isDotted(points.length)}
                                    key={metric.key}
                                />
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
            <ChartData metrics={visible} rows={chartRows} title={title} />
        </ToolPanel>
    );
}

export function AccountingChartNotice({
    description,
    notice,
    size = ChartSize.Standard,
    title,
}: {
    readonly description: string;
    readonly notice: string;
    readonly size?: ChartSize;
    readonly title: string;
}) {
    return (
        <ToolPanel description={description} title={title}>
            <ChartEmpty icon={ChartNoAxesColumn} size={size} title={notice} />
        </ToolPanel>
    );
}

function ChartData({
    metrics,
    rows,
    title,
}: {
    readonly metrics: readonly MetricColumn[];
    readonly rows: ChartRow[];
    readonly title: string;
}) {
    const { format, t } = useText('accounting.visualizations.chart');
    const [isOpen, setIsOpen] = useState(false);
    const columns: DataTableColumn<ChartRow>[] = [
        {
            accessorKey: PERIOD_START,
            cell: ({ row }) =>
                format.dateRange(row.original.from, row.original.to),
            header: t('period'),
            meta: { isRowHeader: true, kind: DataTableColumnKind.Date },
        },
        ...metrics.map(({ key, label, unit }): DataTableColumn<ChartRow> => ({
            accessorKey: key,
            cell: ({ row }) => (
                <MetricValue unit={unit} value={row.original[key] ?? null} />
            ),
            header: label,
            meta: { kind: DataTableColumnKind.Number },
        })),
    ];
    return (
        <>
            <Button
                aria-expanded={isOpen}
                aria-label={t(isOpen ? 'hideDataFor' : 'viewDataFor', {
                    title,
                })}
                className="self-start"
                onClick={() => setIsOpen(!isOpen)}
                size="sm"
                type="button"
                variant="outline"
            >
                {t(isOpen ? 'hideData' : 'viewData')}
                <ChevronDown
                    aria-hidden
                    className={cn(
                        'size-4 transition-transform',
                        isOpen && 'rotate-180',
                    )}
                />
            </Button>
            {isOpen && (
                <DataTable
                    aria-label={t('dataOf', { title })}
                    columns={columns}
                    data={rows}
                    filterPlaceholder={t('searchPeriods')}
                    initialSorting={[{ desc: false, id: PERIOD_START }]}
                    rowId={({ from }) => from}
                />
            )}
        </>
    );
}

function isPercentUnit(unit: MetricUnit): boolean {
    return unit === MetricUnit.Percent;
}

function tickTextOf(
    format: LocaleFormat,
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
