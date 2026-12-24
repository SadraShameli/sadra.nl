'use client';

import { useMemo } from 'react';

import { MissingValue } from '~/components/MissingValue';
import { StatStrip, StatStripSize } from '~/components/StatStrip';
import { useText } from '~/lib/i18n/useText';
import {
    computeStreaks,
    type LightAssessment,
    outcomeTally,
} from '~/lib/trading/analytics';

import { expectancyStat, outcomeCount } from './outcomeStats';

export function KpiStrip({ assessments }: { assessments: LightAssessment[] }) {
    const { format, t } = useText('tradeChecklist');
    const stats = useMemo(() => {
        const streak = computeStreaks(assessments);
        return {
            currentLoss: streak.currentLoss,
            currentWin: streak.currentWin,
            tally: outcomeTally(assessments),
            total: assessments.length,
        };
    }, [assessments]);
    const { tally } = stats;

    return (
        <StatStrip
            className="app-trade-checklist__kpi-strip [&_dd+dd]:min-h-8"
            items={[
                {
                    caption: t('analytics.outcomesWithR', {
                        outcomes: outcomeCount(t, tally.outcomes),
                        withR: tally.withR,
                    }),
                    id: 'trades-graded',
                    label: t('analytics.tradesGraded'),
                    value: String(stats.total),
                },
                {
                    caption: t('analytics.sampleSize', {
                        count: tally.outcomes,
                    }),
                    id: 'win-rate',
                    label: t('shared.winRate'),
                    value:
                        tally.outcomes > 0 ? (
                            format.percent(tally.winRate, 0)
                        ) : (
                            <MissingValue
                                reason={t('analytics.noOutcomesReason')}
                            />
                        ),
                },
                {
                    caption: t('analytics.acrossWithR', {
                        outcomes: outcomeCount(t, tally.withR),
                    }),
                    id: 'cumulative-r',
                    label: t('analytics.cumulativeR'),
                    value:
                        tally.withR > 0 ? (
                            format.r(tally.sumR, 1)
                        ) : (
                            <MissingValue reason={t('analytics.noRReason')} />
                        ),
                },
                {
                    caption: t(
                        stats.currentWin > 0
                            ? 'analytics.winStreak'
                            : stats.currentLoss > 0
                              ? 'analytics.lossStreak'
                              : 'analytics.noStreak',
                    ),
                    id: 'current-streak',
                    label: t('analytics.currentStreak'),
                    value: String(
                        stats.currentWin > 0
                            ? stats.currentWin
                            : stats.currentLoss,
                    ),
                },
                expectancyStat({ format, t }, tally),
            ]}
            size={StatStripSize.Large}
        />
    );
}
