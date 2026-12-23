import { BookOpen, CircleCheck, Dumbbell, Wallet } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { DashboardRow, DashboardSection } from '~/components/dashboard';
import { type AttentionEntry, AttentionKind } from '~/lib/dashboard';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';

import { OverviewEmpty } from './OverviewEmpty';

export function AttentionSection({
    entries,
}: {
    readonly entries: readonly AttentionEntry[];
}) {
    const t = useTranslations('profile.overview.attention');
    return (
        <DashboardSection
            count={entries.length === 0 ? undefined : entries.length}
            isDivided={false}
            title={t('title')}
        >
            {entries.length === 0 ? (
                <OverviewEmpty
                    description={t('emptyHint')}
                    icon={CircleCheck}
                    title={t('emptyTitle')}
                />
            ) : (
                entries.map((entry) => (
                    <AttentionRow entry={entry} key={entry.kind} />
                ))
            )}
        </DashboardSection>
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
                    icon={Wallet}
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
