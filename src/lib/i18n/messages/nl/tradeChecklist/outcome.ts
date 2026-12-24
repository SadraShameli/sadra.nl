import { type tradeChecklistOutcomeMessages } from '~/lib/i18n/messages/en/tradeChecklist/outcome';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistOutcomeMessages: Translated<
    typeof tradeChecklistOutcomeMessages
> = {
    actualR: 'Werkelijke R (optioneel)',
    actualRisk: 'Werkelijk genomen risico ($)',
    cancel: 'Annuleren',
    description:
        'Leg vast hoe het afliep, dan worden de statistieken achteraf beter.',
    deviations: 'Afwijkingen',
    executionDetails: 'Details van de uitvoering (optioneel)',
    followedAsWritten: 'Het plan gevolgd zoals het er staat',
    notesPlaceholder: 'Wat er gebeurde, wat werkte en wat je wilt onthouden.',
    save: 'Resultaat opslaan',
    saveFailed:
        'Het resultaat kon niet worden opgeslagen. Je wijzigingen staan er nog.',
    title: 'Resultaat van de trade vastleggen',
};
