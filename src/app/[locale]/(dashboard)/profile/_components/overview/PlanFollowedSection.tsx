'use client';

import { ChartNoAxesColumn } from 'lucide-react';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { useState } from 'react';

import {
    DashboardCountRow,
    DashboardSection,
    SegmentedSwitch,
} from '~/components/dashboard';
import { PanelSubheading } from '~/components/PanelSubheading';
import { Skeleton } from '~/components/ui/skeleton';
import {
    type AdherenceBar,
    AdherenceRange,
    type OverviewAssessment,
    type PlanAdherence,
    planAdherence,
} from '~/lib/dashboard';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';

import { type AdherencePoint } from './AdherenceChart';
import { OverviewEmpty } from './OverviewEmpty';
import { dayTabLabel } from './overviewText';

const AdherenceChart = dynamic(
    async () => {
        const chart = await import('./AdherenceChart');
        return chart.AdherenceChart;
    },
    { loading: () => <Skeleton className="h-44 w-full" />, ssr: false },
);

const RANGE_ORDER = [
    AdherenceRange.Days7,
    AdherenceRange.Days28,
    AdherenceRange.Days90,
] as const;

const DENSE_BARS = 8;

export function PlanFollowedSection({
    assessments,
    now,
}: {
    readonly assessments: readonly OverviewAssessment[];
    readonly now: Date;
}) {
    const t = useTranslations('profile.overview.planFollowed');
    const [range, setRange] = useState(AdherenceRange.Days7);
    const adherence = planAdherence(assessments, range, now);
    return (
        <DashboardSection
            actions={
                <SegmentedSwitch
                    label={t('range')}
                    onValueChange={setRange}
                    options={RANGE_ORDER.map((value) => ({
                        label: t(`ranges.${value}`),
                        value,
                    }))}
                    value={range}
                />
            }
            className="@container"
            title={t('title')}
        >
            {adherence.total === 0 ? (
                <OverviewEmpty
                    description={t('emptyHint')}
                    icon={ChartNoAxesColumn}
                    title={t('emptyTitle')}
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
    const text = useText('profile.overview.planFollowed');
    const isDense = bars.length > DENSE_BARS;
    return (
        <>
            <div aria-hidden className="mt-3.5">
                <AdherenceChart
                    points={bars.map((bar) =>
                        chartPoint(text.format, bar, range, isDense),
                    )}
                />
            </div>
            <ul className="sr-only">
                {bars.map((bar) => (
                    <li key={bar.date.getTime()}>
                        {barDescription(text, bar, range)}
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
    const { format, t } = useText('profile.overview.planFollowed');
    const checklist = useTranslations('tradeChecklist.labels.deviations');
    const { bars, deviations, followed, total } = adherence;
    return (
        <div className="grid gap-6 min-[900px]:@xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] min-[900px]:@xl:gap-0">
            <div className="min-w-0">
                <p className="m-0 font-serif text-3xl/9 font-normal tracking-tight tabular-nums">
                    {format.percent(followed / total, 0)}
                </p>
                <p className="m-0 text-ink-muted">
                    {t('followedOf', { followed: String(followed), total })}
                </p>
                <AdherenceBars bars={bars} range={range} />
            </div>
            <div className="min-w-0 min-[900px]:@xl:ml-5 min-[900px]:@xl:border-l min-[900px]:@xl:border-line min-[900px]:@xl:pl-5">
                <PanelSubheading className="mb-2 font-semibold">
                    {t('deviations')}
                </PanelSubheading>
                {deviations.length === 0 ? (
                    <p className="m-0 border-t border-line-faint pt-3.5 text-ink-muted">
                        {t('noDeviations')}
                    </p>
                ) : (
                    deviations.map(({ deviation, trades }) => (
                        <DashboardCountRow
                            count={t('trades', { count: trades })}
                            href={routes.tradeChecklist.analytics}
                            isQuiet
                            key={deviation}
                            title={checklist(deviation)}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

function barCaption(bar: AdherenceBar, isDense: boolean): string {
    if (bar.total === 0) return '';
    return isDense ? String(bar.total) : `${bar.followed}/${bar.total}`;
}

function barDescription(
    { format, t }: TextContext<'profile.overview.planFollowed'>,
    bar: AdherenceBar,
    range: AdherenceRange,
): string {
    const date = barLabel(format, bar.date, range);
    const isDay = range === AdherenceRange.Days7;
    return bar.total === 0
        ? t(isDay ? 'dayWithoutTrades' : 'weekWithoutTrades', { date })
        : t(isDay ? 'dayFollowed' : 'weekFollowed', {
              date,
              followed: String(bar.followed),
              total: String(bar.total),
          });
}

function barLabel(
    format: LocaleFormat,
    date: Date,
    range: AdherenceRange,
): string {
    return range === AdherenceRange.Days7
        ? dayTabLabel(format, date)
        : format.dayMonth(date);
}

function chartPoint(
    format: LocaleFormat,
    bar: AdherenceBar,
    range: AdherenceRange,
    isDense: boolean,
): AdherencePoint {
    const deviated = bar.total - bar.followed;
    const caption = barCaption(bar, isDense);
    return {
        deviated,
        deviatedCaption: deviated === 0 ? '' : caption,
        followed: bar.followed,
        followedCaption: deviated === 0 ? caption : '',
        label: barLabel(format, bar.date, range),
    };
}
