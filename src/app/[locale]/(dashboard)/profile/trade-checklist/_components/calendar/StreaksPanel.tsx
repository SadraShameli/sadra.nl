'use client';

import { useMemo } from 'react';

import { streakText } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/tradeText';
import { StatStrip } from '~/components/StatStrip';
import { useText } from '~/lib/i18n/useText';
import { computeStreaks, type LightAssessment } from '~/lib/trading/analytics';

export function StreaksPanel({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const { format, t } = useText('tradeChecklist');
    const stats = useMemo(() => computeStreaks(assessments), [assessments]);

    return (
        <StatStrip
            className="app-trade-checklist__streaks-panel"
            items={[
                {
                    id: 'current-streak',
                    label: t('calendar.currentStreak'),
                    value: streakText({ t }, stats),
                },
                {
                    id: 'longest-win',
                    label: t('calendar.longestWin'),
                    value: format.count(stats.bestWin),
                },
                {
                    id: 'longest-loss',
                    label: t('calendar.longestLoss'),
                    value: format.count(stats.bestLoss),
                },
                {
                    id: 'trading-days',
                    label: t('calendar.tradingDays'),
                    value: format.count(stats.consecutiveTradingDays),
                },
            ]}
        />
    );
}
