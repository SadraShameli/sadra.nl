'use client';

import { ChartNoAxesColumn } from 'lucide-react';
import { type ReactNode, useContext, useState } from 'react';
import {
    BarChart,
    Pie,
    PieChart,
    type PieLabelRenderProps,
    Tooltip,
} from 'recharts';

import type { TitleTag } from '~/components/ui/title-tag';

import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    CHART_MARGIN,
    ChartHorizontalAxes,
    ChartNameAxis,
    ChartValueAxis,
    HORIZONTAL_CHART_MARGIN,
} from '~/components/ui/chart/chart-axes';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import { ChartBar } from '~/components/ui/chart/chart-series';
import {
    ChartTooltip,
    ChartTooltipBox,
    ChartTooltipRow,
    useTooltipAbove,
} from '~/components/ui/chart/chart-tooltip';
import { SeriesLook, SeriesShape } from '~/components/ui/chart/series-look';
import { euroTicks, percentTicks } from '~/components/ui/chart/tick-text';
import { valueScaleOf } from '~/components/ui/chart/value-scale';
import { Progress } from '~/components/ui/progress';
import { SkeletonText } from '~/components/ui/skeleton';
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
import { useText } from '~/lib/i18n/useText';

import { formatMetric, MetricUnit } from './AccountingChart';
import {
    AccountingChartView,
    AccountingChartViewContext,
    type BreakdownOnlyChartView,
    isBreakdownOnlyChartView,
} from './AccountingChartTypeSelect';

const VISIBLE_ITEMS = 8;
const PLACEHOLDER_ITEMS = 4;
const FULL_SCALE = 100;
const BAR_ROW_HEIGHT = 40;
const BAR_CHART_PADDING = 40;

type RankingChartView = AccountingChartView.Column | BreakdownOnlyChartView;

const NAME_WIDTH = 120;
const DARKEST_SLICE = 100;
const LIGHTEST_SLICE = 14;
const DONUT_HOLE = '55%';
const SMALLEST_NUMBERED_SLICE = 0.03;
const PIE_RADIUS = '80%';

export interface RankingItem {
    readonly id: string;
    readonly label: string;
    readonly value: number;
}

interface RankedItem extends RankingItem {
    readonly rank: string;
}

interface ShareItem extends RankedItem {
    readonly fill: string;
    readonly magnitude: number;
}

const RANKING_LIST_CLASS = 'm-0 flex list-none flex-col gap-3 p-0';

const RANK_KEY = 'rank' satisfies keyof RankedItem;
const VALUE_KEY = 'value' satisfies keyof RankedItem;
const MAGNITUDE_KEY = 'magnitude' satisfies keyof ShareItem;

const SHARE_CONFIG: ChartConfig = {};
const LABEL_KEY = 'label' satisfies keyof RankedItem;

export function AccountingRanking({
    description,
    items,
    title,
    titleAs,
    unit,
}: {
    readonly description: string;
    readonly items: readonly RankingItem[];
    readonly title: string;
    readonly titleAs?: TitleTag;
    readonly unit: MetricUnit;
}) {
    const text = useText('accounting.visualizations.chart');
    const { t } = text;
    const isPending = useIsPagePending();
    const [expanded, setExpanded] = useState(false);
    const preference = useContext(AccountingChartViewContext);
    const view =
        preference === AccountingChartView.Column ||
        isBreakdownOnlyChartView(preference)
            ? preference
            : undefined;
    const sorted = items.toSorted(
        (left, right) =>
            Math.abs(right.value) - Math.abs(left.value) ||
            text.format.collator.compare(left.label, right.label),
    );
    const maximum = Math.abs(sorted[0]?.value ?? 0);
    const visible = expanded ? sorted : sorted.slice(0, VISIBLE_ITEMS);
    return (
        <ToolPanel description={description} title={title} titleAs={titleAs}>
            {isPending ? (
                <PendingRanking isChart={view !== undefined} />
            ) : visible.length === 0 ? (
                <ChartEmpty
                    icon={ChartNoAxesColumn}
                    size={ChartSize.Compact}
                    title={t('rankingEmpty')}
                />
            ) : view === undefined ? (
                <ol className={RANKING_LIST_CLASS}>
                    {visible.map(({ id, label, value }) => (
                        <RankingRow
                            key={id}
                            label={label}
                            share={
                                maximum === 0
                                    ? 0
                                    : (Math.abs(value) / maximum) * FULL_SCALE
                            }
                            value={formatMetric(text, unit, value)}
                        />
                    ))}
                </ol>
            ) : (
                <RankingChart
                    items={visible}
                    maximum={maximum}
                    title={title}
                    unit={unit}
                    view={view}
                />
            )}
            {sorted.length > VISIBLE_ITEMS && (
                <Button
                    aria-expanded={expanded}
                    className="self-start"
                    onClick={() => setExpanded(!expanded)}
                    size="sm"
                    type="button"
                    variant="outline"
                >
                    {expanded
                        ? t('showFewer')
                        : t('showAll', { count: String(sorted.length) })}
                </Button>
            )}
        </ToolPanel>
    );
}

function PendingRanking({ isChart }: { readonly isChart: boolean }) {
    return isChart ? (
        <ChartSkeleton />
    ) : (
        <ol className={RANKING_LIST_CLASS}>
            {Array.from({ length: PLACEHOLDER_ITEMS }, (_, index) => (
                <RankingRow
                    key={index}
                    label={<SkeletonText className="w-32" />}
                    share={0}
                    value={<SkeletonText className="w-16" />}
                />
            ))}
        </ol>
    );
}

function RankingChart({
    items,
    maximum,
    title,
    unit,
    view,
}: {
    readonly items: readonly RankingItem[];
    readonly maximum: number;
    readonly title: string;
    readonly unit: MetricUnit;
    readonly view: RankingChartView;
}) {
    const text = useText('accounting.visualizations.chart');
    const { t } = text;
    const barConfig: ChartConfig = {
        [VALUE_KEY]: {
            label: t('value'),
            look: SeriesLook.Solid,
            shape: SeriesShape.Bar,
        },
    };
    const isShare =
        view === AccountingChartView.Pie || view === AccountingChartView.Donut;
    const isHorizontal = view === AccountingChartView.HorizontalBar;
    const ranked = items.map((item, index): RankedItem => ({
        ...item,
        rank: String(index + 1),
    }));
    const shares = isShare
        ? ranked.map((item, index): ShareItem => ({
              ...item,
              fill: sliceFill(index, ranked.length),
              magnitude: Math.abs(item.value),
          }))
        : undefined;
    const chartTitle = t('rankingChart', { title });
    const exactValue = (value: number) => formatMetric(text, unit, value);
    const scale = valueScaleOf(
        ranked.map(({ value }) => value),
        { hasZero: true, isWhole: unit === MetricUnit.Count },
    );
    const tickText = {
        [MetricUnit.Count]: text.format.count,
        [MetricUnit.Euros]: euroTicks(text.format, scale),
        [MetricUnit.Percent]: percentTicks(text.format, scale),
    }[unit];

    return (
        <>
            {shares === undefined ? (
                <ChartContainer
                    config={barConfig}
                    data-chart-type={view}
                    style={
                        isHorizontal
                            ? {
                                  minHeight:
                                      ranked.length * BAR_ROW_HEIGHT +
                                      BAR_CHART_PADDING,
                              }
                            : undefined
                    }
                >
                    <BarChart
                        data={ranked}
                        layout={isHorizontal ? 'vertical' : 'horizontal'}
                        margin={
                            isHorizontal
                                ? HORIZONTAL_CHART_MARGIN
                                : CHART_MARGIN
                        }
                        title={chartTitle}
                    >
                        {isHorizontal ? (
                            <ChartHorizontalAxes
                                nameKey={LABEL_KEY}
                                nameWidth={NAME_WIDTH}
                                scale={scale}
                                text={tickText}
                            />
                        ) : (
                            <>
                                <ChartValueAxis scale={scale} text={tickText} />
                                <ChartNameAxis
                                    dataKey={RANK_KEY}
                                    names={ranked.map(({ rank }) => rank)}
                                />
                            </>
                        )}
                        <ChartTooltip<RankedItem>
                            labelOf={({ label }) => label}
                            valueText={exactValue}
                        />
                        <ChartBar
                            dataKey={VALUE_KEY}
                            isHorizontal={isHorizontal}
                        />
                    </BarChart>
                </ChartContainer>
            ) : (
                <figure className="m-0 flex flex-col gap-2">
                    {maximum === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            {t('shareZero')}
                        </p>
                    ) : (
                        <ChartContainer
                            config={SHARE_CONFIG}
                            data-chart-type={view}
                        >
                            <PieChart title={chartTitle}>
                                <SliceTooltip
                                    items={shares}
                                    valueText={exactValue}
                                />
                                <Pie
                                    data={shares}
                                    dataKey={MAGNITUDE_KEY}
                                    innerRadius={
                                        view === AccountingChartView.Donut
                                            ? DONUT_HOLE
                                            : 0
                                    }
                                    isAnimationActive={false}
                                    label={sliceRank}
                                    labelLine={false}
                                    nameKey={RANK_KEY}
                                    outerRadius={PIE_RADIUS}
                                    stroke="var(--surface)"
                                    strokeWidth={2}
                                />
                            </PieChart>
                        </ChartContainer>
                    )}
                    <figcaption className="text-sm text-muted-foreground">
                        {t('shareNote')}
                    </figcaption>
                </figure>
            )}
            <Table>
                <TableCaption className="sr-only">
                    {t('rankingValues', { title })}
                </TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead scope="col">{t('rank')}</TableHead>
                        <TableHead scope="col">{t('category')}</TableHead>
                        <TableHead className="text-right" scope="col">
                            {t('value')}
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {(shares ?? ranked).map(
                        ({ id, label, rank, value }, index) => (
                            <TableRow key={id}>
                                <TableCell className="w-12 tabular-nums">
                                    {rank}
                                </TableCell>
                                <TableRowHeader className="wrap-anywhere whitespace-normal">
                                    <span className="flex items-center gap-2">
                                        {shares !== undefined && (
                                            <span
                                                aria-hidden
                                                className="size-2.5 shrink-0 rounded-xs"
                                                style={{
                                                    backgroundColor:
                                                        shares[index]?.fill,
                                                }}
                                            />
                                        )}
                                        {label}
                                    </span>
                                </TableRowHeader>
                                <TableCell className="text-right whitespace-nowrap tabular-nums">
                                    {exactValue(value)}
                                </TableCell>
                            </TableRow>
                        ),
                    )}
                </TableBody>
            </Table>
        </>
    );
}

function RankingRow({
    label,
    share,
    value,
}: {
    readonly label: ReactNode;
    readonly share: number;
    readonly value: ReactNode;
}) {
    return (
        <li className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 wrap-break-word">{label}</span>
                <span className="shrink-0 tabular-nums">{value}</span>
            </div>
            <div aria-hidden>
                <Progress className="h-1.5" value={share} />
            </div>
        </li>
    );
}

function sliceFill(index: number, count: number): string {
    const step = (DARKEST_SLICE - LIGHTEST_SLICE) / Math.max(1, count - 1);
    const share = Math.round(DARKEST_SLICE - index * step);
    return `color-mix(in oklab, var(--camel) ${String(share)}%, var(--card))`;
}

function sliceRank({ name, percent, x, y }: PieLabelRenderProps) {
    return (percent ?? 0) < SMALLEST_NUMBERED_SLICE ? null : (
        <text
            dominantBaseline="central"
            fill="var(--ink)"
            fontSize={12}
            textAnchor="middle"
            x={x}
            y={y}
        >
            {name}
        </text>
    );
}

function SliceTooltip({
    items,
    valueText,
}: {
    readonly items: readonly ShareItem[];
    readonly valueText: (value: number) => string;
}) {
    const { t } = useText('accounting.visualizations.chart');
    const above = useTooltipAbove();
    return (
        <Tooltip
            content={({ active, payload }) => {
                const item = items.find(
                    ({ rank }) => rank === payload[0]?.name,
                );
                return active && item !== undefined ? (
                    <ChartTooltipBox
                        className={above?.className}
                        label={item.label}
                    >
                        <ChartTooltipRow
                            label={t('value')}
                            value={valueText(item.value)}
                        />
                    </ChartTooltipBox>
                ) : null;
            }}
            cursor={false}
            isAnimationActive={false}
            position={above?.position}
        />
    );
}
