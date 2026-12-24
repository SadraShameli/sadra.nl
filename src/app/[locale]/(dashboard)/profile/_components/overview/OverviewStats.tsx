import { MissingValue } from '~/components/MissingValue';
import { StatStrip, StatStripSize } from '~/components/StatStrip';
import { type PeriodSummary, type ProfileOverview } from '~/lib/dashboard';
import { useText } from '~/lib/i18n/useText';
import { usdCents, usdCentsText } from '~/lib/prop-accounts/core';

export function OverviewStats({
    isLoading,
    overview,
    summary,
}: {
    readonly isLoading: boolean;
    readonly overview: ProfileOverview;
    readonly summary: PeriodSummary;
}) {
    const { format, t } = useText('profile.overview.stats');
    const { propAccounts } = overview;
    const [lastPayout] = overview.payouts;
    return (
        <StatStrip
            className="[&_dd+dd]:min-h-8 md:[&_dd+dd]:min-h-0 [&>dl]:grid [&>dl]:grid-cols-2 lg:[&>dl]:grid-cols-3"
            isLoading={isLoading}
            items={[
                {
                    caption: t('trades', { count: summary.resultCount }),
                    id: 'result',
                    label: t('result'),
                    value:
                        summary.resultCount === 0 ? (
                            <MissingValue />
                        ) : (
                            format.r(summary.resultR, 1)
                        ),
                },
                {
                    caption: t('partOf', {
                        part: String(summary.wins),
                        total: String(summary.outcomes),
                    }),
                    id: 'win-rate',
                    label: t('winRate'),
                    value:
                        summary.outcomes === 0 ? (
                            <MissingValue />
                        ) : (
                            format.percent(summary.wins / summary.outcomes, 0)
                        ),
                },
                {
                    caption: t('partOf', {
                        part: String(summary.followed),
                        total: String(summary.judged),
                    }),
                    id: 'plan-followed',
                    label: t('planFollowed'),
                    value:
                        summary.judged === 0 ? (
                            <MissingValue />
                        ) : (
                            format.percent(summary.followed / summary.judged, 0)
                        ),
                },
                {
                    caption: propAccounts.stages || t('noAccounts'),
                    id: 'prop-accounts',
                    label: t('propAccounts'),
                    value: format.count(propAccounts.active),
                },
                {
                    caption:
                        lastPayout === undefined
                            ? t('noPayout')
                            : t('lastPayout', {
                                  account: lastPayout.accountLabel,
                                  date: format.dayMonth(lastPayout.paidOn),
                              }),
                    id: 'paid-out',
                    label: t('paidOut'),
                    value: usdCentsText(format, usdCents(summary.payoutCents)),
                },
                {
                    caption:
                        summary.openWorkouts === 0
                            ? t('sets', { count: summary.sets })
                            : t('openWorkouts', {
                                  count: summary.openWorkouts,
                              }),
                    id: 'workouts',
                    label: t('workouts'),
                    value: format.count(summary.finishedWorkouts),
                },
            ]}
            size={StatStripSize.Large}
        />
    );
}
