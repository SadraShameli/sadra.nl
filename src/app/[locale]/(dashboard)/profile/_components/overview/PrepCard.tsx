import { ClipboardCheck } from 'lucide-react';

import type { OverviewPrep } from '~/lib/dashboard';

import {
    DashboardLeadCard,
    DashboardLeadRow,
    DashboardLink,
} from '~/components/dashboard';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';
import { shownPlanName } from '~/lib/trading/planText';

import { prepProgressText } from './overviewText';
import { useFreshPlanDay } from './useFreshPlanDay';

const VISIBLE_CHECKS = 3;

export function PrepCard({
    now,
    prep,
}: {
    readonly now: Date;
    readonly prep: null | OverviewPrep;
}) {
    const text = useText('profile.overview');
    const { t } = text;
    const checklist = useText('tradeChecklist');
    useFreshPlanDay(now, prep?.date);
    if (prep === null) {
        return (
            <DashboardLeadCard
                action={t('prep.createPlan')}
                detail={t('prep.noPlanHint')}
                headline={t('prep.noPlan')}
                href={routes.profile.tradingPlans}
                icon={ClipboardCheck}
                label={t('prep.title')}
            />
        );
    }
    const { openChecks, planName, totalChecks } = prep;
    const isDone = openChecks.length === 0;
    return (
        <DashboardLeadCard
            action={t(isDone ? 'prep.view' : 'prep.finish')}
            detail={
                <>
                    <span>
                        {prepProgressText(text, {
                            date: prep.date,
                            done: totalChecks - openChecks.length,
                            now,
                            total: totalChecks,
                        })}
                    </span>
                    <DashboardLink
                        className="min-w-0"
                        href={routes.profile.tradingPlans}
                    >
                        <span className="truncate">
                            {shownPlanName(checklist, planName)}
                        </span>
                    </DashboardLink>
                </>
            }
            headline={
                isDone
                    ? t('prep.ready')
                    : t('prep.checksLeft', { count: openChecks.length })
            }
            href={routes.tradeChecklist.prep}
            icon={ClipboardCheck}
            label={t('prep.title')}
        >
            {openChecks.slice(0, VISIBLE_CHECKS).map((key) => (
                <DashboardLeadRow
                    detail={checklist.t(`prep.hints.${key}`)}
                    end={t('prep.open')}
                    href={routes.tradeChecklist.prep}
                    key={key}
                    title={checklist.t(`prep.checks.${key}`)}
                />
            ))}
        </DashboardLeadCard>
    );
}
