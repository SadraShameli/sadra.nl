import { type tradeChecklistHistoryMessages } from '~/lib/i18n/messages/en/tradeChecklist/history';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistHistoryMessages: Translated<
    typeof tradeChecklistHistoryMessages
> = {
    activePlan: 'Actief plan',
    allInJournal: 'Alle beoordelingen staan in je <link>journal</link>.',
    count: '{count, plural, one {# beoordeling} other {# beoordelingen}}',
    deleteAll: 'Alles verwijderen',
    deleteAllDescription:
        'Alle cijfers en resultaten worden definitief verwijderd.',
    deleteAllFailed: 'De beoordelingen konden niet worden verwijderd.',
    deleteAllTitle: 'Alle {count, number} beoordelingen verwijderen?',
    deleteDescription:
        'Het cijfer en het resultaat worden definitief verwijderd.',
    deleteFailed: 'De beoordeling kon niet worden verwijderd.',
    deleteTitle: 'De beoordeling van {date} verwijderen?',
    editPlan: 'Plan bewerken',
    emptyDescription: 'Beoordeel een setup om je geschiedenis te beginnen.',
    manage: 'recente beoordelingen',
    newest: 'Nieuwste {shown, number} van {total, number}',
    openJournal: 'Journal openen',
    recent: 'Recent',
    settingUp: 'Je eerste tradingplan wordt toegevoegd.',
    starterPlan: 'Startplan: vul je eigen regels in',
    switchPlan: 'Plan wisselen',
    switchPlanFailed: 'Wisselen van plan is niet gelukt.',
    unlistedPlan: 'Plan ten tijde van deze beoordeling',
};
