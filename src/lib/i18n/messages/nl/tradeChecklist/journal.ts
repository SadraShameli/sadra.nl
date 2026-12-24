import { type tradeChecklistJournalMessages } from '~/lib/i18n/messages/en/tradeChecklist/journal';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistJournalMessages: Translated<
    typeof tradeChecklistJournalMessages
> = {
    allGrades: 'Alle cijfers',
    allOutcomes: 'Alle resultaten',
    allSetupTypes: 'Alle soorten setups',
    allWindows: 'Alle vensters',
    anyMentalFlag: 'Elk mentaal signaal',
    assessments: 'Beoordelingen',
    componentScores: 'Scores per onderdeel',
    count: '{shown, number} van {total, number} beoordelingen',
    countFiltered:
        '{shown, number} van {total, number} beoordelingen (gefilterd)',
    date: 'Datum in het journal',
    deviatedFromPlan: 'Afgeweken van het plan',
    emptyDescription:
        'Beoordeelde setups verschijnen hier om te filteren en terug te kijken.',
    execution: 'Uitvoering',
    filterByDate: 'Filteren op datum',
    filterInfo: 'De filters staan in de URL, dus je kunt een weergave delen.',
    filters: 'Journalfilters',
    mentalFlag: 'Mentaal signaal',
    mentalFlags: 'Mentale signalen',
    noMatchesDescription: 'Wis je filters of kies een andere datum.',
    noMatchesTitle: 'Geen beoordelingen gevonden',
    noMentalFlags: 'Geen',
    noNotes: 'Geen notities',
    onDate: 'Op {date}',
    outcomeOpen: 'Open',
    outsideWindow: 'Buiten venster',
    redFlags: 'Waarschuwingen',
    risked: '{amount} geriskeerd',
    score: 'Score',
    searchNotes: 'Notities zoeken',
    searchNotesPlaceholder: 'Notities zoeken…',
    strengths: 'Sterke punten',
    view: 'Bekijken',
    weaknesses: 'Zwakke punten',
    when: 'Wanneer',
    window: 'Venster',
};
