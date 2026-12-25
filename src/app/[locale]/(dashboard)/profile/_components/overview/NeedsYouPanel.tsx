import {
    BookOpen,
    CircleCheck,
    ClipboardCheck,
    Dumbbell,
    ListChecks,
    TriangleAlert,
} from 'lucide-react';

import { DashboardRow } from '~/components/dashboard';
import { EmptyState } from '~/components/ui/empty-state';
import {
    type AttentionEntry,
    AttentionKind,
    type OverviewPrep,
} from '~/lib/dashboard';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';
import { planMoment } from '~/lib/trading/planTime';

import { OverviewPanel } from './OverviewPanel';
import { OverviewRows, PendingOverviewRows } from './OverviewRows';
import { relativeDayLabel } from './overviewText';
import { useFreshPlanDay } from './useFreshPlanDay';

export function NeedsYouPanel({
    entries,
    isPlanToReview,
    now,
    prep,
}: {
    readonly entries: readonly AttentionEntry[];
    readonly isPlanToReview: boolean;
    readonly now: Date | null;
    readonly prep: null | OverviewPrep;
}) {
    const { t } = useText('profile.overview.attention');
    useFreshPlanDay(now, prep?.date);
    const openPrep = prep !== null && prep.openChecks.length > 0 ? prep : null;
    return (
        <OverviewPanel title={t('title')}>
            {now === null ? (
                <PendingOverviewRows />
            ) : isPlanToReview || openPrep !== null || entries.length > 0 ? (
                <OverviewRows>
                    {isPlanToReview && (
                        <DashboardRow
                            detail={t('starterPlanHint')}
                            href={routes.profile.tradingPlans}
                            icon={ListChecks}
                            title={t('starterPlan')}
                        />
                    )}
                    {openPrep !== null && <PrepRow now={now} prep={openPrep} />}
                    {entries.map((entry) => (
                        <AttentionRow entry={entry} key={entry.kind} />
                    ))}
                </OverviewRows>
            ) : (
                <EmptyState
                    description={t('emptyHint')}
                    icon={CircleCheck}
                    title={t('emptyTitle')}
                />
            )}
        </OverviewPanel>
    );
}

function AttentionRow({ entry }: { readonly entry: AttentionEntry }) {
    const { format, t } = useText('profile.overview.attention');
    switch (entry.kind) {
        case AttentionKind.MissingOutcome: {
            const { day, time } = planMoment(entry.at);
            return (
                <DashboardRow
                    detail={t('assessmentAt', {
                        count: entry.count,
                        grade: entry.grade,
                        time,
                    })}
                    end={format.dayMonth(day)}
                    href={routes.tradeChecklist.journal}
                    icon={BookOpen}
                    title={t('recordOutcomes', {
                        count: entry.count,
                        total: String(entry.count),
                    })}
                />
            );
        }
        case AttentionKind.PlanRulesChanged: {
            const isSingle = entry.count === 1;
            return (
                <DashboardRow
                    detail={
                        isSingle
                            ? entry.accountLabel
                            : t('accountAndMore', {
                                  account: entry.accountLabel,
                                  count: String(entry.count - 1),
                              })
                    }
                    end={t('accounts', { count: entry.count })}
                    href={
                        isSingle
                            ? routes.propCalculator.accounts.detail(
                                  entry.accountId,
                              )
                            : routes.propCalculator.accounts.index
                    }
                    icon={TriangleAlert}
                    title={t('planRulesChanged')}
                />
            );
        }
        case AttentionKind.UnfinishedWorkout: {
            return (
                <DashboardRow
                    detail={t('stillOpen', { name: entry.name })}
                    end={format.dayMonth(entry.at)}
                    href={routes.lifting.log}
                    icon={Dumbbell}
                    title={t('finishWorkout')}
                />
            );
        }
    }
}

function PrepRow({
    now,
    prep,
}: {
    readonly now: Date;
    readonly prep: OverviewPrep;
}) {
    const text = useText('profile.overview');
    const { t } = text;
    return (
        <DashboardRow
            detail={t('prep.progress', {
                done: String(prep.totalChecks - prep.openChecks.length),
                total: String(prep.totalChecks),
            })}
            end={relativeDayLabel(text, prep.date, now)}
            href={routes.tradeChecklist.prep}
            icon={ClipboardCheck}
            title={t('prep.finish')}
        />
    );
}
