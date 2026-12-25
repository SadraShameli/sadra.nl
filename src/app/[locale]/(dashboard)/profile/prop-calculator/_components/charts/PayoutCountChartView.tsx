'use client';

import AccountsPassedDistributionChart from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/AccountsPassedDistributionChart';
import { ChartSize } from '~/components/ChartSkeleton';
import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';

import { ChartEmptyState } from './ChartEmptyState';

export default function PayoutCountChartView({
    result,
}: {
    readonly result: SimOutputs;
}) {
    const { t } = useText('propToolPages.chart');
    return result.fundedPayoutCountDistribution.length === 0 ? (
        <ChartEmptyState size={ChartSize.Tall} title={t('empty.noFunded')} />
    ) : (
        <AccountsPassedDistributionChart
            caption={t('axis.payoutCount')}
            distribution={result.fundedPayoutCountDistribution}
            hasOpenEnd
            size={ChartSize.Tall}
        />
    );
}
