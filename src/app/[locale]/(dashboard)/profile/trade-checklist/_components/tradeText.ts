import { type TextContext } from '~/lib/i18n/Translator';
import { type StreakStats, type TradeTotals } from '~/lib/trading/analytics';

export function resultParts(
    { t }: Pick<TextContext<'tradeChecklist'>, 't'>,
    totals: TradeTotals,
    isShort = false,
): string[] {
    return [
        totals.wins > 0 && t('calendar.tallyWins', { count: totals.wins }),
        totals.losses > 0 &&
            t('calendar.tallyLosses', { count: totals.losses }),
        totals.breakevens > 0 &&
            t('calendar.tallyBreakevens', { count: totals.breakevens }),
        totals.noTrades > 0 &&
            t(
                isShort
                    ? 'calendar.tallyNoTradesShort'
                    : 'calendar.tallyNoTrades',
                { count: totals.noTrades },
            ),
        totals.open > 0 && t('calendar.tallyOpen', { count: totals.open }),
    ].filter((part) => part !== false);
}

export function streakText(
    { t }: Pick<TextContext<'tradeChecklist'>, 't'>,
    {
        currentLoss,
        currentWin,
    }: Pick<StreakStats, 'currentLoss' | 'currentWin'>,
): string {
    if (currentWin > 0) return t('calendar.tallyWins', { count: currentWin });
    if (currentLoss > 0)
        return t('calendar.tallyLosses', { count: currentLoss });
    return t('calendar.noStreak');
}
