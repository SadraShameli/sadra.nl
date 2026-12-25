import { Fragment } from 'react';

import { MissingValue } from '~/components/MissingValue';
import { StatStrip, StatStripSize } from '~/components/StatStrip';
import { type PeriodSummary, type ProfileOverview } from '~/lib/dashboard';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { usdCents, usdCentsText } from '~/lib/prop-accounts/core';

type StatsText = TextContext<'profile.overview.stats'>;

const STAGE_SEPARATOR = ', ';
const ALL_FIGURES = 6;
const ALL_FIGURES_CLASS =
    '[&_dd+dd]:min-h-8 md:[&_dd+dd]:min-h-0 [&>dl]:grid [&>dl]:grid-cols-2 lg:[&>dl]:grid-cols-3';

export function OverviewStats({
    hasAccounts,
    hasTrades,
    hasWorkouts,
    isLoading,
    overview,
    summary,
}: {
    readonly hasAccounts: boolean;
    readonly hasTrades: boolean;
    readonly hasWorkouts: boolean;
    readonly isLoading: boolean;
    readonly overview: ProfileOverview;
    readonly summary: PeriodSummary;
}) {
    const text = useText('profile.overview.stats');
    const items = [
        ...(hasTrades ? tradeFigures(text, summary) : []),
        ...(hasAccounts ? accountFigures(text, overview, summary) : []),
        ...(hasWorkouts ? [workoutFigure(text, summary)] : []),
    ];
    return (
        <StatStrip
            className={
                items.length === ALL_FIGURES ? ALL_FIGURES_CLASS : undefined
            }
            isLoading={isLoading}
            items={items}
            size={StatStripSize.Large}
        />
    );
}

function accountFigures(
    { format, t }: StatsText,
    { payouts, propAccounts }: ProfileOverview,
    summary: PeriodSummary,
) {
    const [lastPayout] = payouts;
    return [
        {
            caption:
                propAccounts.stages === '' ? (
                    t('noAccounts')
                ) : (
                    <StageCounts stages={propAccounts.stages} />
                ),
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
    ];
}

function StageCounts({ stages }: { readonly stages: string }) {
    return stages.split(STAGE_SEPARATOR).map((stage, index) => (
        <Fragment key={stage}>
            {index > 0 && STAGE_SEPARATOR}
            <span className="whitespace-nowrap">{stage}</span>
        </Fragment>
    ));
}

function tradeFigures({ format, t }: StatsText, summary: PeriodSummary) {
    const share = (part: number, total: number) =>
        total === 0
            ? { caption: t('noTrades'), value: <MissingValue /> }
            : {
                  caption: t('partOf', {
                      part: String(part),
                      total: String(total),
                  }),
                  value: format.percent(part / total, 0),
              };
    return [
        {
            caption:
                summary.resultCount === 0
                    ? t('noTrades')
                    : t('trades', { count: summary.resultCount }),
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
            ...share(summary.wins, summary.outcomes),
            id: 'win-rate',
            label: t('winRate'),
        },
        {
            ...share(summary.followed, summary.judged),
            id: 'plan-followed',
            label: t('planFollowed'),
        },
    ];
}

function workoutFigure({ format, t }: StatsText, summary: PeriodSummary) {
    return {
        caption:
            summary.openWorkouts === 0
                ? t('sets', { count: summary.sets })
                : t('openWorkouts', { count: summary.openWorkouts }),
        id: 'workouts',
        label: t('workouts'),
        value: format.count(summary.finishedWorkouts),
    };
}
