import { useTranslations } from 'next-intl';

import {
    CardSkeleton,
    PageHeaderSkeleton,
    TitledCardSkeleton,
} from '~/components/PageSkeleton';
import { StatStrip, StatStripSize } from '~/components/StatStrip';
import { Skeleton } from '~/components/ui/skeleton';

const DETAIL_BODY_ROWS = 6;
const LOG_EXERCISE_BLOCKS = 2;
const ROUTINE_CARDS = 3;

export function BodyViewSkeleton() {
    const t = useTranslations('lifting');
    return (
        <div aria-busy="true" className="flex flex-col gap-6">
            <TitledCardSkeleton bodyClassName="h-24" title={t('body.add')} />
            <StatStripSkeleton
                labels={[
                    t('body.entries'),
                    t('body.latestWeight'),
                    t('body.latestBodyfat'),
                    t('body.weightDelta'),
                ]}
            />
            <TitledCardSkeleton bodyClassName="h-48" title={t('body.trend')} />
            <TitledCardSkeleton
                bodyClassName="h-64"
                title={t('body.history')}
            />
        </div>
    );
}

export function ExercisesBrowserSkeleton() {
    const t = useTranslations('lifting');
    return (
        <div aria-busy="true" className="flex flex-col gap-6">
            <StatStripSkeleton
                labels={[
                    t('exercises.total'),
                    t('shared.custom'),
                    t('exercises.builtIn'),
                ]}
            />
            <TitledCardSkeleton
                bodyClassName="h-96"
                title={t('exercises.library')}
            />
        </div>
    );
}

export function GoalsViewSkeleton() {
    const t = useTranslations('lifting');
    return (
        <div aria-busy="true" className="flex flex-col gap-6">
            <StatStripSkeleton
                labels={[
                    t('labels.goalStatuses.active'),
                    t('labels.goalStatuses.achieved'),
                    t('labels.goalStatuses.failed'),
                    t('labels.goalStatuses.paused'),
                ]}
            />
            <TitledCardSkeleton
                bodyClassName="h-24"
                title={t('goals.newGoal')}
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
                <TitledCardSkeleton
                    bodyClassName="h-32"
                    title={t('goals.achievementHeatmap')}
                />
                <TitledCardSkeleton
                    bodyClassName="h-72 w-72"
                    title={t('goals.targetCalendar')}
                />
            </div>
            <TitledCardSkeleton
                bodyClassName="h-64"
                title={t('goals.allGoals')}
            />
        </div>
    );
}

export function HistoryViewSkeleton() {
    const t = useTranslations('lifting');
    return (
        <TitledCardSkeleton bodyClassName="h-96" title={t('shared.workouts')} />
    );
}

export function LiftingDetailSkeleton() {
    return (
        <div aria-busy="true" className="flex flex-col gap-8">
            <PageHeaderSkeleton className="mb-0" />
            <CardSkeleton rows={DETAIL_BODY_ROWS} />
        </div>
    );
}

export function LogShellSkeleton() {
    return (
        <div aria-busy="true">
            <Skeleton className="mb-4 h-16 w-full rounded-2xl" />
            <div className="flex flex-col gap-4">
                {Array.from({ length: LOG_EXERCISE_BLOCKS }, (_, index) => (
                    <Skeleton className="h-48 w-full rounded-2xl" key={index} />
                ))}
            </div>
        </div>
    );
}

export function ProgramsLibrarySkeleton() {
    const t = useTranslations('lifting');
    return (
        <div aria-busy="true" className="flex flex-col gap-6">
            <StatStripSkeleton
                labels={[
                    t('shared.active'),
                    t('programs.enrollments'),
                    t('shared.custom'),
                    t('programs.available'),
                ]}
            />
            <TitledCardSkeleton
                bodyClassName="h-24"
                title={t('programs.yourLibrary')}
            />
            <TitledCardSkeleton
                bodyClassName="h-96"
                title={t('programs.browse')}
            />
        </div>
    );
}

export function RoutinesViewSkeleton() {
    return (
        <div aria-busy="true" className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {Array.from({ length: ROUTINE_CARDS }, (_, index) => (
                <CardSkeleton key={index} />
            ))}
        </div>
    );
}

export function TodayHeroSkeleton() {
    const t = useTranslations('lifting');
    return (
        <div aria-busy="true" className="flex flex-col gap-6">
            <StatStripSkeleton
                labels={[
                    t('shared.currentStreak'),
                    t('today.sessionsThisWeek'),
                    t('shared.recentPrs'),
                ]}
                size={StatStripSize.Large}
            />
            <TitledCardSkeleton
                bodyClassName="h-9 w-80 max-w-full"
                title={t('today.getStarted')}
            />
            <TitledCardSkeleton
                bodyClassName="h-40"
                title={t('shared.recentPrs')}
            />
        </div>
    );
}

function StatStripSkeleton({
    labels,
    size = StatStripSize.Default,
}: {
    readonly labels: readonly string[];
    readonly size?: StatStripSize;
}) {
    return (
        <StatStrip
            isLoading
            items={labels.map((label) => ({ id: label, label, value: null }))}
            size={size}
        />
    );
}
