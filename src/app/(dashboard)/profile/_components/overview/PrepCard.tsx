import { ClipboardCheck } from 'lucide-react';

import type { OverviewPrep } from '~/lib/dashboard';

import {
    DashboardLeadCard,
    DashboardLeadRow,
    DashboardLink,
} from '~/components/dashboard';
import { formatCountOf } from '~/lib/format';
import { routes } from '~/lib/site/routes';
import { PREP_CHECK_META } from '~/lib/trading/prepChecks';

import { prepDayLabel } from './overviewText';
import { useFreshPlanDay } from './useFreshPlanDay';

const VISIBLE_CHECKS = 3;

export function PrepCard({
    now,
    prep,
}: {
    readonly now: Date;
    readonly prep: null | OverviewPrep;
}) {
    useFreshPlanDay(now, prep?.date);
    if (prep === null) {
        return (
            <DashboardLeadCard
                action="Create plan"
                detail="Your daily prep starts with a trading plan."
                headline="No trading plan yet"
                href={routes.profile.tradingPlans}
                icon={ClipboardCheck}
                label="Pre-market prep"
            />
        );
    }
    const { openChecks, planName, totalChecks } = prep;
    const isDone = openChecks.length === 0;
    return (
        <DashboardLeadCard
            action={isDone ? 'View prep' : 'Finish prep'}
            detail={
                <>
                    <span>
                        {totalChecks - openChecks.length} of {totalChecks} done{' '}
                        {prepDayLabel(prep.date, now)}.
                    </span>
                    <DashboardLink
                        className="min-w-0"
                        href={routes.profile.tradingPlans}
                    >
                        <span className="truncate">{planName}</span>
                    </DashboardLink>
                </>
            }
            headline={
                isDone
                    ? 'Ready for the open'
                    : `${formatCountOf(openChecks.length, 'check')} left`
            }
            href={routes.tradeChecklist.prep}
            icon={ClipboardCheck}
            label="Pre-market prep"
        >
            {openChecks.slice(0, VISIBLE_CHECKS).map((key) => (
                <DashboardLeadRow
                    detail={PREP_CHECK_META[key].hint}
                    end="Open"
                    href={routes.tradeChecklist.prep}
                    key={key}
                    title={PREP_CHECK_META[key].label}
                />
            ))}
        </DashboardLeadCard>
    );
}
