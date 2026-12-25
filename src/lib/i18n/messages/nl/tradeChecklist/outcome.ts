import { type tradeChecklistOutcomeMessages } from '~/lib/i18n/messages/en/tradeChecklist/outcome';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistOutcomeMessages: Translated<
    typeof tradeChecklistOutcomeMessages
> = {
    actualR: 'Resultaat in R (optioneel)',
    actualRisk: 'Risico dat je nam ($)',
    cancel: 'Annuleren',
    description: 'Leg vast hoe het afliep, om er later van te leren.',
    deviations: 'Afwijkingen',
    executionDetails: 'Details van de uitvoering (optioneel)',
    followedAsWritten: 'Ik heb het plan gevolgd',
    notesPlaceholder: 'Wat gebeurde er en wat wil je onthouden?',
    save: 'Resultaat opslaan',
    saveFailed:
        'Het resultaat kon niet worden opgeslagen. Je wijzigingen staan er nog.',
    title: 'Resultaat vastleggen',
};
