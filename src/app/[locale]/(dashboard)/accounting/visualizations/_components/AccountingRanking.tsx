'use client';

import { type ReactNode, useContext, useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Pie,
    PieChart,
    ReferenceLine,
    XAxis,
    type XAxisProps,
    YAxis,
} from 'recharts';

import type { TitleTag } from '~/components/ui/title-tag';

import { ChartSkeleton } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import {
    CHART_BAR_PROPS,
    CHART_REFERENCE_LINE_PROPS,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '~/components/ui/chart';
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
    accountingValueDomain,
    type BreakdownOnlyChartView,
    isBreakdownOnlyChartView,
} from './AccountingChartTypeSelect';

const VISIBLE_ITEMS = 8;
const PLACEHOLDER_ITEMS = 4;
const FULL_SCALE = 100;
const BAR_ROW_HEIGHT = 24;
const BAR_CHART_PADDING = 72;

type RankingChartView = AccountingChartView.Column | BreakdownOnlyChartView;

const BAR_COLOR = 'var(--chart-1)';

const CHART_COLORS = [
    BAR_COLOR,
    'var(--chart-2)',
    'var(--chart-3)',
    'var(--chart-4)',
    'var(--chart-5)',
];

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
                <p className="text-sm text-muted-foreground">
                    {t('rankingEmpty')}
                </p>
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
        [VALUE_KEY]: { color: BAR_COLOR, label: t('value') },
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
              fill: CHART_COLORS[index % CHART_COLORS.length] ?? BAR_COLOR,
              magnitude: Math.abs(item.value),
          }))
        : undefined;
    const chartTitle = t('rankingChart', { title });
    const exactValue = (value: number) => formatMetric(text, unit, value);
    const rankLabel = (rank: unknown) =>
        ranked.find((item) => item.rank === rank)?.label;
    const valueAxis = {
        allowDecimals: unit !== MetricUnit.Count,
        domain: accountingValueDomain,
        tickCount: 4,
        tickFormatter: exactValue,
        type: 'number',
    } satisfies XAxisProps;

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
                        accessibilityLayer
                        data={ranked}
                        layout={isHorizontal ? 'vertical' : 'horizontal'}
                        title={chartTitle}
                    >
                        <CartesianGrid
                            horizontal={!isHorizontal}
                            vertical={isHorizontal}
                        />
                        {isHorizontal ? (
                            <>
                                <XAxis {...CHART_X_AXIS_PROPS} {...valueAxis} />
                                <YAxis
                                    {...CHART_Y_AXIS_PROPS}
                                    dataKey={RANK_KEY}
                                    type="category"
                                />
                            </>
                        ) : (
                            <>
                                <XAxis
                                    {...CHART_X_AXIS_PROPS}
                                    dataKey={RANK_KEY}
                                    type="category"
                                />
                                <YAxis {...CHART_Y_AXIS_PROPS} {...valueAxis} />
                            </>
                        )}
                        <ReferenceLine
                            {...CHART_REFERENCE_LINE_PROPS}
                            x={isHorizontal ? 0 : undefined}
                            y={isHorizontal ? undefined : 0}
                        />
                        <ChartTooltip
                            content={
                                <ChartTooltipContent
                                    labelFormatter={rankLabel}
                                    valueFormatter={exactValue}
                                />
                            }
                        />
                        <Bar
                            {...CHART_BAR_PROPS}
                            dataKey={VALUE_KEY}
                            fill="var(--color-value)"
                            radius={3}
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
                            <PieChart accessibilityLayer title={chartTitle}>
                                <ChartTooltip
                                    content={
                                        <ChartTooltipContent
                                            formatter={(_magnitude, rank) => {
                                                const item = shares.find(
                                                    (entry) =>
                                                        entry.rank === rank,
                                                );
                                                if (item === undefined)
                                                    return null;
                                                return (
                                                    <>
                                                        <span>
                                                            {item.label}
                                                        </span>
                                                        <span className="ml-auto font-mono tabular-nums">
                                                            {exactValue(
                                                                item.value,
                                                            )}
                                                        </span>
                                                    </>
                                                );
                                            }}
                                            hideLabel
                                        />
                                    }
                                    cursor={false}
                                />
                                <Pie
                                    data={shares}
                                    dataKey={MAGNITUDE_KEY}
                                    innerRadius={
                                        view === AccountingChartView.Donut
                                            ? '55%'
                                            : 0
                                    }
                                    isAnimationActive={false}
                                    nameKey={RANK_KEY}
                                    stroke="var(--surface)"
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
                                <TableCell className="text-right font-mono whitespace-nowrap tabular-nums">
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
                <span className="shrink-0 font-mono tabular-nums">{value}</span>
            </div>
            <div aria-hidden>
                <Progress className="h-1.5" value={share} />
            </div>
        </li>
    );
}
