import { BookOpen, CircleCheck, Dumbbell, Wallet } from 'lucide-react';

import { DashboardRow, DashboardSection } from '~/components/dashboard';
import { type AttentionEntry, AttentionKind } from '~/lib/dashboard';
import { formatDisplayDayMonth, formatDisplayTime } from '~/lib/format';
import { routes } from '~/lib/site/routes';

import { OverviewEmpty } from './OverviewEmpty';

export function AttentionSection({
    entries,
}: {
    readonly entries: readonly AttentionEntry[];
}) {
    return (
        <DashboardSection
            count={entries.length === 0 ? undefined : entries.length}
            isDivided={false}
            title="Needs attention"
        >
            {entries.length === 0 ? (
                <OverviewEmpty
                    description="Nothing needs you right now."
                    icon={CircleCheck}
                    title="All caught up"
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
    switch (entry.kind) {
        case AttentionKind.MissingOutcome: {
            const latest = `${entry.grade} assessment at ${formatDisplayTime(entry.at)}`;
            return (
                <DashboardRow
                    detail={entry.count === 1 ? latest : `Latest: ${latest}`}
                    end={formatDisplayDayMonth(entry.at)}
                    href={routes.tradeChecklist.journal}
                    icon={BookOpen}
                    title={
                        entry.count === 1
                            ? 'Record the outcome'
                            : `Record ${entry.count} outcomes`
                    }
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
                            : `${entry.accountLabel} and ${entry.count - 1} more`
                    }
                    href={
                        isSingle
                            ? routes.propCalculator.accounts.detail(
                                  entry.accountId,
                              )
                            : routes.propCalculator.accounts.index
                    }
                    icon={Wallet}
                    title="Plan rules changed"
                />
            );
        }
        case AttentionKind.UnfinishedWorkout: {
            return (
                <DashboardRow
                    detail={`${entry.name} is still open`}
                    end={formatDisplayDayMonth(entry.at)}
                    href={routes.lifting.log}
                    icon={Dumbbell}
                    title="Finish the workout"
                />
            );
        }
    }
}
