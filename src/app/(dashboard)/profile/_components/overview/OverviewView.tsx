'use client';

import { ListChecks, Mail, Monitor } from 'lucide-react';
import Link from 'next/link';

import type { ProfileOverview } from '~/lib/dashboard';

import { DashboardLink, DashboardPage } from '~/components/dashboard';
import { Button } from '~/components/ui/button';
import { formatCountOf, formatDisplayWeekdayDate } from '~/lib/format';
import { routes } from '~/lib/site/routes';
import { sensorHubTabHref, SensorHubTabId } from '~/lib/site/sensorHubTab';

import { ActivitySection } from './ActivitySection';
import { AttentionSection } from './AttentionSection';
import { OverviewGrid } from './OverviewGrid';
import { OverviewSkeleton } from './OverviewSkeleton';
import { firstNameOf, greetingAt } from './overviewText';
import { PlanFollowedSection } from './PlanFollowedSection';
import { PrepCard } from './PrepCard';
import { TotalsSection } from './TotalsSection';
import { useCurrentMinute } from './useCurrentMinute';
import { WeekSection } from './WeekSection';

export function OverviewView({
    isAdmin,
    name,
    overview,
}: {
    readonly isAdmin: boolean;
    readonly name: string;
    readonly overview: ProfileOverview;
}) {
    const now = useCurrentMinute();
    if (now === null) return <OverviewSkeleton />;
    const firstName = firstNameOf(name);
    return (
        <DashboardPage
            actions={
                <Button asChild>
                    <Link href={routes.tradeChecklist.index}>
                        <ListChecks aria-hidden />
                        Run checklist
                    </Link>
                </Button>
            }
            description={formatDisplayWeekdayDate(now)}
            title={
                <>
                    {greetingAt(now)}
                    {firstName !== '' && (
                        <>
                            , <em className="text-camel italic">{firstName}</em>
                        </>
                    )}
                </>
            }
        >
            <OverviewGrid>
                <PrepCard now={now} prep={overview.prep} />
                <AttentionSection entries={overview.attention} />
                <WeekSection
                    assessments={overview.assessments}
                    now={now}
                    workouts={overview.workouts}
                />
                <ActivitySection
                    entries={overview.activity}
                    now={now}
                    records={overview.records}
                    unitWeight={overview.unitWeight}
                />
                <PlanFollowedSection
                    assessments={overview.assessments}
                    now={now}
                />
                <TotalsSection totals={overview.totals} />
            </OverviewGrid>
            <div className="mt-6.5 flex flex-wrap gap-x-6.5 gap-y-2.5 border-t border-line pt-4.5">
                <DashboardLink href={routes.profile.account} icon={Monitor}>
                    {formatCountOf(overview.totals.sessions, 'active session')}
                </DashboardLink>
                {isAdmin && (
                    <DashboardLink
                        href={sensorHubTabHref(SensorHubTabId.Subscriptions)}
                        icon={Mail}
                    >
                        Email subscriptions
                    </DashboardLink>
                )}
            </div>
        </DashboardPage>
    );
}
