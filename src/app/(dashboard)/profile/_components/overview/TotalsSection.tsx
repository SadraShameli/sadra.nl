import { ChartLine, Dumbbell, Radio, Wallet } from 'lucide-react';

import type { OverviewTotals } from '~/lib/dashboard';

import { DashboardCountRow, DashboardSection } from '~/components/dashboard';
import { formatCount } from '~/lib/format';
import { routes } from '~/lib/site/routes';

export function TotalsSection({ totals }: { readonly totals: OverviewTotals }) {
    return (
        <DashboardSection title="Totals">
            <DashboardCountRow
                count={formatCount(totals.tradingPlans)}
                href={routes.profile.tradingPlans}
                icon={ChartLine}
                title="Trading plans"
            />
            <DashboardCountRow
                count={formatCount(totals.propAccounts)}
                href={routes.propCalculator.accounts.index}
                icon={Wallet}
                title="Prop accounts"
            />
            <DashboardCountRow
                count={formatCount(totals.workouts)}
                href={routes.profile.workouts}
                icon={Dumbbell}
                title="Workouts"
            />
            {totals.devices !== null && (
                <DashboardCountRow
                    count={formatCount(totals.devices)}
                    href={routes.profile.sensorHub}
                    icon={Radio}
                    title="Devices"
                />
            )}
        </DashboardSection>
    );
}
