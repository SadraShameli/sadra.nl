import { type tradeChecklistJournalMessages } from '~/lib/i18n/messages/en/tradeChecklist/journal';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistJournalMessages: Translated<
    typeof tradeChecklistJournalMessages
> = {
    allGrades: 'Alle beoordelingen',
    allOutcomes: 'Alle resultaten',
    allSetupTypes: 'Alle setups',
    allWindows: 'Alle tijdvakken',
    anyDate: 'Elke datum',
    anyMentalFlag: 'Elke stemming',
    assessments: 'Trades',
    componentScores: 'Scores per onderdeel',
    count: '{shown, number} van {total, number} trades',
    deviatedFromPlan: 'Afgeweken van het plan',
    editOutcome: 'Resultaat bewerken',
    emptyDescription: 'Setups die je beoordeelt, verschijnen hier.',
    execution: 'Uitvoering',
    filters: 'Filters van het journal',
    mentalFlag: 'Gemoedstoestand',
    mentalFlags: 'Gemoedstoestand',
    noMatchesDescription: 'Wis je filters of kies een andere datum.',
    noMatchesTitle: 'Geen trades gevonden',
    outcomeOpen: 'Open',
    outsideWindow: 'Buiten tijdvak',
    partialDetail: 'De beoordeling, de score en het resultaat zijn volledig.',
    partialTitle: 'Sommige details zijn niet te lezen',
    redFlags: 'Waarschuwingen',
    risked: '{amount} geriskeerd',
    score: 'Score',
    searchNotes: 'Notities zoeken',
    searchNotesPlaceholder: 'Notities zoeken',
    strengths: 'Sterke punten',
    unreadable: 'Niet te lezen',
    weaknesses: 'Zwakke punten',
    when: 'Datum',
    window: 'Tijdvak',
};
