import { ChevronRight, CircleCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import type { OverviewAssessment, OverviewWorkout } from '~/lib/dashboard';

import { DashboardLink } from '~/components/dashboard';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import { Link } from '~/lib/i18n/navigation';
import { type MessageKey } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';

import {
    BandLabelSide,
    LANE_TICKS,
    type LaneBand,
    laneBand,
    lanePosition,
} from './laneGeometry';
import { timeSpanLabel } from './overviewText';

const LANE_COLUMNS =
    'min-[900px]:@xl:grid-cols-[110px_minmax(0,1fr)_118px] min-[900px]:@xl:gap-3.5 min-[900px]:@2xl:grid-cols-[150px_minmax(0,1fr)_124px]';

const FULL_LANE = 100;
const LABEL_GAP = 1.5;

export function AssessmentLane({
    assessment,
}: {
    readonly assessment: OverviewAssessment;
}) {
    const { format, t } = useText('profile.overview');
    const outcomes = useTranslations('tradeChecklist.labels.outcomes');
    const { createdAt, followedPlan, grade, outcome } = assessment;
    const position = lanePosition(createdAt, createdAt);
    return (
        <Lane
            detail={t('week.graded', { grade })}
            href={routes.tradeChecklist.journal}
            isDone={followedPlan === true}
            isQuiet={followedPlan !== true}
            result={
                followedPlan === null && outcome !== null
                    ? outcomes(outcome)
                    : t(`planResult.${planResultKey(followedPlan)}`)
            }
            title={t('week.assessmentAt', { time: format.time(createdAt) })}
        >
            <span
                className="absolute inset-y-0 grid w-9 place-items-center rounded-xs bg-camel text-xs font-medium text-on-camel"
                style={{
                    left: `clamp(0px, calc(${position}% - 18px), calc(100% - 36px))`,
                }}
            >
                {grade}
            </span>
        </Lane>
    );
}

export function LaneAxis() {
    const t = useTranslations('profile.overview.week');
    return (
        <div
            aria-hidden
            className={cn(
                'hidden h-8 items-center text-xs text-ink-muted min-[900px]:@xl:grid',
                LANE_COLUMNS,
            )}
        >
            <span>{t('entry')}</span>
            <div className="relative h-5 tabular-nums">
                {LANE_TICKS.map(({ hour, position }) => (
                    <span
                        className="absolute top-0.5 -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
                        key={hour}
                        style={{ left: `${position}%` }}
                    >
                        {String(hour).padStart(2, '0')}:00
                    </span>
                ))}
            </div>
            <span className="pr-5.25 text-right">{t('result')}</span>
        </div>
    );
}

export function LaneGroup({
    children,
    href,
    title,
}: {
    readonly children: ReactNode;
    readonly href: AppRoute;
    readonly title: string;
}) {
    return (
        <div className="border-t border-line-faint py-2.5">
            <DashboardLink
                className="h-8.5 font-semibold text-ink hover:text-camel"
                href={href}
            >
                {title}
            </DashboardLink>
            {children}
        </div>
    );
}

export function WorkoutLane({
    workout,
}: {
    readonly workout: OverviewWorkout;
}) {
    const text = useText('profile.overview');
    const { endedAt, id, name, setCount, startedAt } = workout;
    const band = laneBand(startedAt, endedAt);
    const time = timeSpanLabel(text, startedAt, endedAt);
    return (
        <Lane
            detail={time}
            href={
                endedAt === null
                    ? routes.lifting.log
                    : routes.lifting.workout(id)
            }
            isDone={endedAt !== null}
            result={text.t('sets', { count: setCount })}
            title={name}
        >
            <span
                className={cn(
                    'absolute inset-y-0',
                    endedAt === null
                        ? 'rounded-l-xs bg-linear-to-r from-line-camel to-transparent'
                        : 'rounded-xs bg-line-camel',
                )}
                style={{ left: `${band.start}%`, width: `${band.width}%` }}
            />
            <span
                className={cn(
                    'absolute inset-y-0 flex items-center text-xs font-medium whitespace-nowrap tabular-nums',
                    band.labelSide === BandLabelSide.Inside
                        ? 'justify-center text-ink'
                        : 'text-ink-muted',
                )}
                style={labelStyle(band)}
            >
                {time}
            </span>
        </Lane>
    );
}

function labelStyle({ labelSide, start, width }: LaneBand) {
    switch (labelSide) {
        case BandLabelSide.After: {
            return { left: `${start + width + LABEL_GAP}%` };
        }
        case BandLabelSide.Before: {
            return { right: `${FULL_LANE - start + LABEL_GAP}%` };
        }
        case BandLabelSide.Inside: {
            return { left: `${start}%`, width: `${width}%` };
        }
    }
}

function Lane({
    children,
    detail,
    href,
    isDone,
    isQuiet = false,
    result,
    title,
}: {
    readonly children: ReactNode;
    readonly detail: string;
    readonly href: AppRoute;
    readonly isDone: boolean;
    readonly isQuiet?: boolean;
    readonly result: string;
    readonly title: string;
}) {
    return (
        <Link
            className={cn(
                '-mx-2 grid min-h-12.5 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-sm px-2 py-1.25 type-dashboard-detail text-ink transition-colors hover:bg-surface-high focus-camel motion-reduce:transition-none',
                LANE_COLUMNS,
            )}
            href={href}
        >
            <span className="min-w-0 min-[900px]:@xl:text-ink-muted">
                <span className="block truncate">{title}</span>
                <span className="block truncate text-xs text-ink-muted min-[900px]:@xl:sr-only">
                    {detail}
                </span>
            </span>
            <span
                aria-hidden
                className="relative hidden h-8 overflow-hidden rounded-xs bg-surface-sunken min-[900px]:@xl:block"
            >
                {children}
            </span>
            <span
                className={cn(
                    'flex items-center justify-end gap-1.5 whitespace-nowrap',
                    isQuiet && 'text-ink-muted',
                )}
            >
                {isDone && (
                    <CircleCheck aria-hidden className="size-4 text-camel" />
                )}
                {result}
                <ChevronRight aria-hidden className="size-3.75 text-ink" />
            </span>
        </Link>
    );
}

function planResultKey(
    followedPlan: boolean | null,
): MessageKey<'profile.overview.planResult'> {
    if (followedPlan === null) return 'noOutcome';
    return followedPlan ? 'followed' : 'deviated';
}
