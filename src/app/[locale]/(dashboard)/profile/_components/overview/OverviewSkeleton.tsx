'use client';

import { useTranslations } from 'next-intl';

import { DashboardPage, DashboardSection } from '~/components/dashboard';
import { Skeleton } from '~/components/ui/skeleton';
import { cn } from '~/lib/utilities';

import { OverviewGrid } from './OverviewGrid';

const ATTENTION_ROWS = 3;
const ACTIVITY_ROWS = 4;
const TOTAL_ROWS = 4;

export function OverviewSkeleton() {
    const t = useTranslations('profile.overview');
    return (
        <div aria-busy="true">
            <DashboardPage
                actions={<Skeleton className="h-9 w-37 rounded-full" />}
                description={
                    <Skeleton className="my-0.5 h-4 w-48 rounded-full" />
                }
                title={
                    <>
                        <span className="sr-only">{t('loading')}</span>
                        <Skeleton className="my-1 h-7 w-72 max-w-full rounded-full lg:h-8.5" />
                    </>
                }
            >
                <OverviewGrid>
                    <Skeleton className="h-73.5 rounded-lg" />
                    <DashboardSection
                        isDivided={false}
                        title={t('attention.title')}
                    >
                        <SkeletonRows
                            className="h-14.25"
                            count={ATTENTION_ROWS}
                        />
                    </DashboardSection>
                    <DashboardSection title={t('week.title')}>
                        <Skeleton className="h-10.5 rounded-sm" />
                        <Skeleton className="mt-5 h-72 rounded-sm" />
                    </DashboardSection>
                    <DashboardSection title={t('activity.title')}>
                        <SkeletonRows
                            className="h-14.25"
                            count={ACTIVITY_ROWS}
                        />
                    </DashboardSection>
                    <DashboardSection title={t('planFollowed.title')}>
                        <Skeleton className="h-61.5 rounded-sm" />
                    </DashboardSection>
                    <DashboardSection title={t('totals.title')}>
                        <SkeletonRows className="h-12" count={TOTAL_ROWS} />
                    </DashboardSection>
                </OverviewGrid>
            </DashboardPage>
        </div>
    );
}

function SkeletonRows({
    className,
    count,
}: {
    readonly className: string;
    readonly count: number;
}) {
    return Array.from({ length: count }, (_, index) => (
        <div
            className={cn(
                'flex items-center border-t border-line-faint',
                className,
            )}
            key={index}
        >
            <Skeleton className="h-7 w-full rounded-full" />
        </div>
    ));
}
