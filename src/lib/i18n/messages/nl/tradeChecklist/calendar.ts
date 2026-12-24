import { type tradeChecklistCalendarMessages } from '~/lib/i18n/messages/en/tradeChecklist/calendar';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistCalendarMessages: Translated<
    typeof tradeChecklistCalendarMessages
> = {
    bestEver: 'beste ooit',
    currentLossRun: 'huidige reeks verliezen',
    currentWinRun: 'huidige reeks winsten',
    dayLabel: '{date}: {trades}',
    dayOfWeekEmptyDescription:
        'Leg resultaten op verschillende weekdagen vast om je edge per weekdag te zien.',
    dayOfWeekTitle: 'Edge per weekdag',
    longestLoss: 'Langste verliesreeks',
    longestWin: 'Langste winstreeks',
    lossStreak: 'Verliesreeks',
    tallyBreakevens: '{count, number}BE',
    tallyLosses: '{count, number}V',
    tallyWins: '{count, number}W',
    tradeCount: '{count, plural, one {# trade} other {# trades}}',
    tradingDays: 'Handelsdagen',
    weekdaysInARow: 'weekdagen op rij',
    winStreak: 'Winstreeks',
    worstEver: 'slechtste ooit',
};
