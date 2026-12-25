import { type tradeChecklistHistoryMessages } from '~/lib/i18n/messages/en/tradeChecklist/history';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistHistoryMessages: Translated<
    typeof tradeChecklistHistoryMessages
> = {
    activePlan: 'Actief plan',
    clearAll: 'Alles verwijderen',
    count: '{count, plural, one {# beoordeling} other {# beoordelingen}}',
    deleteAll: 'Alles verwijderen',
    deleteAllDescription:
        'Alle cijfers en resultaten worden definitief verwijderd.',
    deleteAllFailed: 'De beoordelingen konden niet worden verwijderd.',
    deleteAllTitle: 'Alle beoordelingen verwijderen?',
    deleteDescription:
        'Het cijfer en het resultaat worden definitief verwijderd.',
    deleteFailed: 'De beoordeling kon niet worden verwijderd.',
    deleteTitle: 'Beoordeling verwijderen?',
    editPlan: 'Plan bewerken',
    emptyDescription: 'Beoordeel een setup om je geschiedenis te beginnen.',
    journalHasAll: 'In het journal staan ze allemaal.',
    recent: 'Recent',
    settingUp: 'Je eerste tradingplan wordt toegevoegd.',
    sort: 'Beoordelingen sorteren',
    sorts: { grade: 'Cijfer', newest: 'Nieuwste', oldest: 'Oudste' },
    switchPlan: 'Ander plan kiezen',
    switchPlanFailed: 'Wisselen van plan is niet gelukt.',
    unlistedPlan: 'Plan ten tijde van deze beoordeling',
};
