'use client';

import { ListChecks, Mail, Monitor } from 'lucide-react';

import type { ProfileOverview } from '~/lib/dashboard';

import { DashboardLink, DashboardPage } from '~/components/dashboard';
import { Button } from '~/components/ui/button';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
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
    const { format, t } = useText('profile.overview');
    const now = useCurrentMinute();
    if (now === null) return <OverviewSkeleton />;
    const firstName = firstNameOf(name);
    const greeting = greetingAt(now);
    return (
        <DashboardPage
            actions={
                <Button asChild>
                    <Link href={routes.tradeChecklist.index}>
                        <ListChecks aria-hidden />
                        {t('runChecklist')}
                    </Link>
                </Button>
            }
            description={format.weekdayDate(now)}
            title={
                firstName === ''
                    ? t(`greetings.${greeting}`)
                    : t.rich(`greetingsByName.${greeting}`, {
                          emphasis: (chunks) => (
                              <em className="text-camel italic">{chunks}</em>
                          ),
                          name: firstName,
                      })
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
                    {t('activeSessions', { count: overview.totals.sessions })}
                </DashboardLink>
                {isAdmin && (
                    <DashboardLink
                        href={sensorHubTabHref(SensorHubTabId.Subscriptions)}
                        icon={Mail}
                    >
                        {t('emailSubscriptions')}
                    </DashboardLink>
                )}
            </div>
        </DashboardPage>
    );
}
