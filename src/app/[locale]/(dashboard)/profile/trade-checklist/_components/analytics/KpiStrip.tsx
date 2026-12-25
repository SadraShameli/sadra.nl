'use client';

import { useMemo } from 'react';

import { streakText } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/tradeText';
import { MissingValue } from '~/components/MissingValue';
import { StatStrip } from '~/components/StatStrip';
import { useText } from '~/lib/i18n/useText';
import {
    computeStreaks,
    type LightAssessment,
    outcomeTally,
} from '~/lib/trading/analytics';

import { outcomeCount } from './outcomeStats';

export function KpiStrip({ assessments }: { assessments: LightAssessment[] }) {
    const { format, t } = useText('tradeChecklist');
    const { streaks, tally } = useMemo(
        () => ({
            streaks: computeStreaks(assessments),
            tally: outcomeTally(assessments),
        }),
        [assessments],
    );
    const missingR = <MissingValue reason={t('analytics.noRReason')} />;
    const outcomes = outcomeCount(t, tally.outcomes);

    return (
        <StatStrip
            className="app-trade-checklist__kpi-strip"
            items={[
                {
                    caption:
                        tally.withR === tally.outcomes
                            ? outcomes
                            : t('analytics.outcomesWithR', {
                                  outcomes,
                                  withR: tally.withR,
                              }),
                    id: 'trades-graded',
                    label: t('analytics.tradesGraded'),
                    value: format.count(assessments.length),
                },
                {
                    id: 'win-rate',
                    label: t('shared.winRate'),
                    value: format.percent(tally.winRate),
                },
                {
                    id: 'cumulative-r',
                    label: t('analytics.cumulativeR'),
                    value: tally.withR > 0 ? format.r(tally.sumR, 1) : missingR,
                },
                {
                    id: 'expectancy',
                    label: t('analytics.expectancy'),
                    value: tally.withR > 0 ? format.r(tally.avgR) : missingR,
                },
                {
                    id: 'current-streak',
                    label: t('calendar.currentStreak'),
                    value: streakText({ t }, streaks),
                },
            ]}
        />
    );
}
