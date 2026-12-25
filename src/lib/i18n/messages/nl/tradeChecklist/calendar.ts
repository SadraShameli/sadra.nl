import { type tradeChecklistCalendarMessages } from '~/lib/i18n/messages/en/tradeChecklist/calendar';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistCalendarMessages: Translated<
    typeof tradeChecklistCalendarMessages
> = {
    best: 'Beste',
    bestGrade: 'beste beoordeling {grade}',
    currentStreak: 'Huidige reeks',
    dayLabel: '{date}: {trades}',
    dayOfWeekEmptyDescription:
        'Leg resultaten op verschillende weekdagen vast om ze te vergelijken.',
    dayOfWeekTitle: 'Winstpercentage per weekdag, alle trades',
    emptyDescription: 'Trades die je beoordeelt, verschijnen hier op hun dag.',
    emptyMonth: 'Geen trades deze maand.',
    longestLoss: 'Langste verliesreeks ooit',
    longestWin: 'Langste winstreeks ooit',
    monthResult: '{result} in totaal',
    nextMonth: 'Volgende maand',
    noStreak: 'Geen',
    previousMonth: 'Vorige maand',
    tallyBreakevens: '{count, number} break-even',
    tallyLosses: '{count, plural, one {# verlies} other {# verliezen}}',
    tallyNoTrades: '{count, number} niet genomen',
    tallyNoTradesShort: '{count, number} geen trade',
    tallyOpen: '{count, number} open',
    tallyWins: '{count, plural, one {# winst} other {# winsten}}',
    today: 'Vandaag',
    tradeCount: '{count, plural, one {# trade} other {# trades}}',
    tradingDays: 'Dagen op rij getraded',
    week: 'Week',
    weekday: 'Weekdag',
};
