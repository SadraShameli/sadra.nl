import { type tradeChecklistCalendarMessages } from '~/lib/i18n/messages/en/tradeChecklist/calendar';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistCalendarMessages: Translated<
    typeof tradeChecklistCalendarMessages
> = {
    bestEver: 'Beste tot nu toe',
    currentLossRun: 'Verliezen op rij nu',
    currentWinRun: 'Winsten op rij nu',
    dayLabel: '{date}: {trades}',
    dayOfWeekEmptyDescription:
        'Leg resultaten op verschillende weekdagen vast om ze te vergelijken.',
    dayOfWeekTitle: 'Winstpercentage per weekdag',
    longestLoss: 'Meeste verliezen op rij',
    longestWin: 'Meeste winsten op rij',
    lossStreak: 'Verliezen op rij',
    tallyBreakevens: '{count, number} break-even',
    tallyLosses: '{count, plural, one {# verlies} other {# verliezen}}',
    tallyWins: '{count, plural, one {# winst} other {# winsten}}',
    tradeCount: '{count, plural, one {# trade} other {# trades}}',
    tradingDays: 'Handelsdagen',
    weekdaysInARow: 'Weekdagen op rij',
    winStreak: 'Winsten op rij',
    worstEver: 'Slechtste tot nu toe',
};
