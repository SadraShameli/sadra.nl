'use client';

import { ChartNoAxesColumn } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { ChartSize } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';

import { type MetricUnit, MetricValue } from './MetricValue';
import { type RankingScale, rankingScaleOf } from './rankingBars';

const VISIBLE_ITEMS = 8;
const PLACEHOLDER_ITEMS = 4;
const PLACEHOLDER_SCALE = rankingScaleOf([]);
const RANKING_LIST_CLASS = 'm-0 flex list-none flex-col gap-3 p-0';

export interface RankingItem {
    readonly id: string;
    readonly label: string;
    readonly value: number;
}

export function AccountingRanking({
    description,
    emptyTitle,
    items,
    title,
    unit,
}: {
    readonly description: string;
    readonly emptyTitle?: string;
    readonly items: readonly RankingItem[];
    readonly title: string;
    readonly unit: MetricUnit;
}) {
    const { format, t } = useText('accounting.visualizations.chart');
    const isPending = useIsPagePending();
    const [isExpanded, setIsExpanded] = useState(false);
    const sorted = items.toSorted(
        (left, right) =>
            Math.abs(right.value) - Math.abs(left.value) ||
            format.collator.compare(left.label, right.label),
    );
    const scale = rankingScaleOf(sorted.map(({ value }) => value));
    const visible = isExpanded ? sorted : sorted.slice(0, VISIBLE_ITEMS);
    return (
        <ToolPanel description={description} title={title}>
            {isPending ? (
                <ol className={RANKING_LIST_CLASS}>
                    {Array.from({ length: PLACEHOLDER_ITEMS }, (_, index) => (
                        <RankingRow
                            amount={0}
                            key={index}
                            label={<SkeletonText className="w-32" />}
                            scale={PLACEHOLDER_SCALE}
                            value={<SkeletonText className="w-16" />}
                        />
                    ))}
                </ol>
            ) : visible.length === 0 ? (
                <ChartEmpty
                    icon={ChartNoAxesColumn}
                    size={ChartSize.Compact}
                    title={emptyTitle ?? t('rankingEmpty')}
                />
            ) : (
                <ol className={RANKING_LIST_CLASS}>
                    {visible.map(({ id, label, value }) => (
                        <RankingRow
                            amount={value}
                            key={id}
                            label={label}
                            scale={scale}
                            value={<MetricValue unit={unit} value={value} />}
                        />
                    ))}
                </ol>
            )}
            {sorted.length > VISIBLE_ITEMS && (
                <Button
                    aria-expanded={isExpanded}
                    className="self-start"
                    onClick={() => setIsExpanded(!isExpanded)}
                    size="sm"
                    type="button"
                    variant="outline"
                >
                    {isExpanded
                        ? t('showFewer')
                        : t('showAll', { count: String(sorted.length) })}
                </Button>
            )}
        </ToolPanel>
    );
}

function RankingRow({
    amount,
    label,
    scale,
    value,
}: {
    readonly amount: number;
    readonly label: ReactNode;
    readonly scale: RankingScale;
    readonly value: ReactNode;
}) {
    const { start, width } = scale.barOf(amount);
    return (
        <li className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 wrap-break-word">{label}</span>
                <span className="shrink-0 tabular-nums">{value}</span>
            </div>
            <div
                aria-hidden
                className="relative h-1.5 rounded-full bg-secondary"
            >
                <div
                    className="absolute inset-y-0 rounded-full bg-primary"
                    data-slot="ranking-bar"
                    style={{
                        left: `${String(start)}%`,
                        width: `${String(width)}%`,
                    }}
                />
                {scale.hasBothSides && (
                    <div
                        className="absolute -inset-y-1 w-px bg-ink-muted"
                        data-slot="ranking-zero"
                        style={{ left: `${String(scale.zero)}%` }}
                    />
                )}
            </div>
        </li>
    );
}
