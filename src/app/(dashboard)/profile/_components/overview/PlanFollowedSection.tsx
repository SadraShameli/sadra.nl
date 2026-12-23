'use client';

import { ChartNoAxesColumn } from 'lucide-react';
import { useState } from 'react';

import { EXECUTION_DEVIATION_LABEL } from '~/app/(app)/trade-checklist/_components/AssessmentBadges';
import {
    DashboardCountRow,
    DashboardSection,
    SegmentedSwitch,
} from '~/components/dashboard';
import { PanelSubheading } from '~/components/PanelSubheading';
import {
    type AdherenceBar,
    AdherenceRange,
    type OverviewAssessment,
    type PlanAdherence,
    planAdherence,
} from '~/lib/dashboard';
import {
    formatCountOf,
    formatDisplayDayMonth,
    formatPercent,
} from '~/lib/format';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';

import { OverviewEmpty } from './OverviewEmpty';
import { dayTabLabel } from './overviewText';

const RANGES = [
    { label: '7 days', value: AdherenceRange.Days7 },
    { label: '28 days', value: AdherenceRange.Days28 },
    { label: '90 days', value: AdherenceRange.Days90 },
];

const TALLEST_BAR_PX = 88;
const DENSE_BARS = 8;

export function PlanFollowedSection({
    assessments,
    now,
}: {
    readonly assessments: readonly OverviewAssessment[];
    readonly now: Date;
}) {
    const [range, setRange] = useState(AdherenceRange.Days7);
    const adherence = planAdherence(assessments, range, now);
    return (
        <DashboardSection
            actions={
                <SegmentedSwitch
                    label="Range"
                    onValueChange={setRange}
                    options={RANGES}
                    value={range}
                />
            }
            className="@container"
            title="Plan followed"
        >
            {adherence.total === 0 ? (
                <OverviewEmpty
                    description="Record an outcome to see how often you follow the plan."
                    icon={ChartNoAxesColumn}
                    title="No trades in this range"
                />
            ) : (
                <AdherenceReport adherence={adherence} range={range} />
            )}
        </DashboardSection>
    );
}

function AdherenceBars({
    bars,
    range,
}: {
    readonly bars: readonly AdherenceBar[];
    readonly range: AdherenceRange;
}) {
    const highest = Math.max(...bars.map((bar) => bar.total));
    const isDense = bars.length > DENSE_BARS;
    return (
        <>
            <div
                aria-hidden
                className="mt-3.5 flex h-36 items-end gap-0.5 text-xs text-ink-muted tabular-nums"
            >
                {bars.map((bar, index) => (
                    <div
                        className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5 whitespace-nowrap"
                        key={bar.date.getTime()}
                    >
                        {bar.total > 0 && (
                            <>
                                <span>
                                    {isDense
                                        ? bar.total
                                        : `${bar.followed}/${bar.total}`}
                                </span>
                                <span
                                    className="flex w-[62%] max-w-8.5 items-end overflow-hidden rounded bg-line-camel"
                                    style={{
                                        height: `${(bar.total / highest) * TALLEST_BAR_PX}px`,
                                    }}
                                >
                                    <span
                                        className="w-full bg-camel"
                                        style={{
                                            height: `${(bar.followed / bar.total) * 100}%`,
                                        }}
                                    />
                                </span>
                            </>
                        )}
                        <span>
                            {isDense && index % 2 === 1
                                ? '\u{A0}'
                                : barLabel(bar.date, range)}
                        </span>
                    </div>
                ))}
            </div>
            <ul className="sr-only">
                {bars.map((bar) => (
                    <li key={bar.date.getTime()}>
                        {barDescription(bar, range)}
                    </li>
                ))}
            </ul>
        </>
    );
}

function AdherenceReport({
    adherence,
    range,
}: {
    readonly adherence: PlanAdherence;
    readonly range: AdherenceRange;
}) {
    const { bars, deviations, followed, total } = adherence;
    return (
        <div className="grid gap-6 min-[900px]:@xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] min-[900px]:@xl:gap-0">
            <div className="min-w-0">
                <p className="m-0 font-serif text-3xl/9 font-medium tracking-tight tabular-nums">
                    {formatPercent(followed / total, 0)}
                </p>
                <p className="m-0 text-ink-muted">
                    {followed} of {formatCountOf(total, 'trade')} followed the
                    plan
                </p>
                <AdherenceBars bars={bars} range={range} />
                <div
                    aria-hidden
                    className="mt-3 flex gap-4 text-xs text-ink-muted"
                >
                    <LegendItem className="bg-camel" label="Followed" />
                    <LegendItem className="bg-line-camel" label="Deviated" />
                </div>
            </div>
            <div className="min-w-0 min-[900px]:@xl:ml-5 min-[900px]:@xl:border-l min-[900px]:@xl:border-line min-[900px]:@xl:pl-5">
                <PanelSubheading className="mb-2 font-semibold">
                    Most common deviations
                </PanelSubheading>
                {deviations.length === 0 ? (
                    <p className="m-0 border-t border-line-faint pt-3.5 text-ink-muted">
                        No deviations recorded.
                    </p>
                ) : (
                    deviations.map(({ deviation, trades }) => (
                        <DashboardCountRow
                            count={formatCountOf(trades, 'trade')}
                            href={routes.tradeChecklist.analytics}
                            isQuiet
                            key={deviation}
                            title={EXECUTION_DEVIATION_LABEL[deviation]}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

function barDescription(bar: AdherenceBar, range: AdherenceRange): string {
    const period =
        range === AdherenceRange.Days7
            ? barLabel(bar.date, range)
            : `Week from ${barLabel(bar.date, range)}`;
    return bar.total === 0
        ? `${period}: no trades`
        : `${period}: ${bar.followed} of ${bar.total} followed the plan`;
}

function barLabel(date: Date, range: AdherenceRange): string {
    return range === AdherenceRange.Days7
        ? dayTabLabel(date)
        : formatDisplayDayMonth(date);
}

function LegendItem({
    className,
    label,
}: {
    readonly className: string;
    readonly label: string;
}) {
    return (
        <span className="flex items-center gap-1.5">
            <span className={cn('size-2.25 rounded', className)} />
            {label}
        </span>
    );
}
