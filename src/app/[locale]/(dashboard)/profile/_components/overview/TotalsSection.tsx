import { ChartLine, Dumbbell, Radio, Wallet } from 'lucide-react';

import type { OverviewTotals } from '~/lib/dashboard';

import { DashboardCountRow, DashboardSection } from '~/components/dashboard';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';

export function TotalsSection({ totals }: { readonly totals: OverviewTotals }) {
    const { format, t } = useText('profile.overview.totals');
    return (
        <DashboardSection title={t('title')}>
            <DashboardCountRow
                count={format.count(totals.tradingPlans)}
                href={routes.profile.tradingPlans}
                icon={ChartLine}
                title={t('tradingPlans')}
            />
            <DashboardCountRow
                count={format.count(totals.propAccounts)}
                href={routes.propCalculator.accounts.index}
                icon={Wallet}
                title={t('propAccounts')}
            />
            <DashboardCountRow
                count={format.count(totals.workouts)}
                href={routes.profile.workouts}
                icon={Dumbbell}
                title={t('workouts')}
            />
            {totals.devices !== null && (
                <DashboardCountRow
                    count={format.count(totals.devices)}
                    href={routes.profile.sensorHub}
                    icon={Radio}
                    title={t('devices')}
                />
            )}
        </DashboardSection>
    );
}
