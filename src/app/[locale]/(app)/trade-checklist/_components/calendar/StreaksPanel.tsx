'use client';

import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { StatStrip, StatStripSize } from '~/components/StatStrip';
import { computeStreaks, type LightAssessment } from '~/lib/trading/analytics';

export function StreaksPanel({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const t = useTranslations('tradeChecklist');
    const stats = useMemo(() => computeStreaks(assessments), [assessments]);

    return (
        <StatStrip
            className="app-trade-checklist__streaks-panel"
            items={[
                {
                    caption: t('calendar.currentWinRun'),
                    id: 'win-streak',
                    label: t('calendar.winStreak'),
                    value: String(stats.currentWin),
                },
                {
                    caption: t('calendar.currentLossRun'),
                    id: 'loss-streak',
                    label: t('calendar.lossStreak'),
                    value: String(stats.currentLoss),
                },
                {
                    caption: t('calendar.bestEver'),
                    id: 'longest-win',
                    label: t('calendar.longestWin'),
                    value: String(stats.bestWin),
                },
                {
                    caption: t('calendar.worstEver'),
                    id: 'longest-loss',
                    label: t('calendar.longestLoss'),
                    value: String(stats.bestLoss),
                },
                {
                    caption: t('calendar.weekdaysInARow'),
                    id: 'trading-days',
                    label: t('calendar.tradingDays'),
                    value: String(stats.consecutiveTradingDays),
                },
            ]}
            size={StatStripSize.Large}
        />
    );
}
