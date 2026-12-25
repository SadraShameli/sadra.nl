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
    scaledWith = metrics,
    size = ChartSize.Standard,
    tableMetrics = [],
    title,
}: {
    readonly description: string;
    readonly metrics: readonly AccountingMetric<T>[];
    readonly points: readonly T[];
    readonly scaledWith?: readonly AccountingMetric<T>[];
    readonly size?: ChartSize;
    readonly tableMetrics?: readonly Omit<
        AccountingMetric<T>,
        'look' | 'style'
    >[];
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
    const unit = metrics[0]?.unit ?? MetricUnit.Euros;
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
    const columns = [...visible, ...tableMetrics];
    const chartRows = points.map((point) =>
        columns.reduce<ChartRow>(
            (row, metric) => ({ ...row, [metric.key]: metric.value(point) }),
            { from: point.from, label: point.label, to: point.to },
        ),
    );
    const measured = scaledWith === metrics ? visible : scaledWith;
    const scale = valueScaleOf(
        measured.flatMap((metric) =>
            points.map((point) => metric.value(point)),
        ),
        { hasZero: true, isWhole: unit === MetricUnit.Count },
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
            ) : (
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
                        key={visible.map(({ key }) => key).join('-')}
                        margin={CHART_MARGIN}
                    >
                        <ChartValueAxis
                            scale={scale}
                            text={tickTextOf(format, unit, scale)}
                        />
                        <ChartPeriodAxis
                            dataKey={PERIOD_LABEL}
                            names={points.map(({ label }) => label)}
                        />
                        <ChartTooltip<ChartRow>
                            labelOf={({ from, to }) =>
                                format.dateRange(from, to)
                            }
                            valueText={(value) =>
                                formatMetric(format, unit, value)
                            }
                        />
                        {visible.map((metric) =>
                            styleOf(metric) === MetricStyle.Bar ? (
                                <ChartBar
                                    dataKey={metric.key}
                                    key={metric.key}
                                />
                            ) : (
                                <ChartLine
                                    dataKey={metric.key}
                                    hasDots={isDotted(points.length)}
                                    key={metric.key}
                                />
                            ),
                        )}
                    </ComposedChart>
                </ChartContainer>
            )}
            <ChartData metrics={columns} rows={chartRows} title={title} />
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
