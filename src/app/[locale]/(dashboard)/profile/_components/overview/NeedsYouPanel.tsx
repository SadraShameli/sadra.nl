import {
    BookOpen,
    CircleCheck,
    ClipboardCheck,
    Dumbbell,
    TriangleAlert,
} from 'lucide-react';

import { DashboardRow } from '~/components/dashboard';
import {
    type AttentionEntry,
    AttentionKind,
    type OverviewPrep,
} from '~/lib/dashboard';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';

import { OverviewEmpty } from './OverviewEmpty';
import { OverviewPanel } from './OverviewPanel';
import { OverviewRows, PendingOverviewRows } from './OverviewRows';
import { prepProgressText } from './overviewText';
import { useFreshPlanDay } from './useFreshPlanDay';

export function NeedsYouPanel({
    entries,
    now,
    prep,
}: {
    readonly entries: readonly AttentionEntry[];
    readonly now: Date | null;
    readonly prep: null | OverviewPrep;
}) {
    const { t } = useText('profile.overview.attention');
    useFreshPlanDay(now, prep?.date);
    const isPrepOpen = prep === null || prep.openChecks.length > 0;
    return (
        <OverviewPanel title={t('title')}>
            {now === null ? (
                <PendingOverviewRows />
            ) : isPrepOpen || entries.length > 0 ? (
                <OverviewRows>
                    {isPrepOpen && <PrepRow now={now} prep={prep} />}
                    {entries.map((entry) => (
                        <AttentionRow entry={entry} key={entry.kind} />
                    ))}
                </OverviewRows>
            ) : (
                <OverviewEmpty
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
            return (
                <DashboardRow
                    detail={t('assessmentAt', {
                        count: entry.count,
                        grade: entry.grade,
                        time: format.time(entry.at),
                    })}
                    end={format.dayMonth(entry.at)}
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
    readonly prep: null | OverviewPrep;
}) {
    const text = useText('profile.overview');
    const { t } = text;
    return prep === null ? (
        <DashboardRow
            detail={t('prep.noPlanHint')}
            href={routes.profile.tradingPlans}
            icon={ClipboardCheck}
            title={t('prep.createPlan')}
        />
    ) : (
        <DashboardRow
            detail={prepProgressText(text, {
                date: prep.date,
                done: prep.totalChecks - prep.openChecks.length,
                now,
                total: prep.totalChecks,
            })}
            end={t('today')}
            href={routes.tradeChecklist.prep}
            icon={ClipboardCheck}
            title={t('prep.finish')}
        />
    );
}
