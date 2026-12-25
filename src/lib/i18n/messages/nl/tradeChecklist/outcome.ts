import { type tradeChecklistOutcomeMessages } from '~/lib/i18n/messages/en/tradeChecklist/outcome';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistOutcomeMessages: Translated<
    typeof tradeChecklistOutcomeMessages
> = {
    actualR: 'Resultaat in R',
    actualRisk: 'Genomen risico ($)',
    deviations: 'Wat deed je anders?',
    edit: 'Resultaat bewerken',
    followedPlan: 'Heb je het plan gevolgd?',
    no: 'Nee',
    notesPlaceholder: 'Wat gebeurde er en wat wil je onthouden?',
    save: 'Resultaat opslaan',
    saveFailed:
        'Het resultaat kon niet worden opgeslagen. Je wijzigingen staan er nog.',
    yes: 'Ja',
};
