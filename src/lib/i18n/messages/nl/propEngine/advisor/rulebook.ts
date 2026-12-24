import { type propEngineAdvisorRulebookMessages } from '~/lib/i18n/messages/en/propEngine/advisor/rulebook';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorRulebookMessages: Translated<
    typeof propEngineAdvisorRulebookMessages
> = {
    customRule: 'je eigen regel (wijkt af van {sources})',
    documentedRule: 'je gedocumenteerde regel',
    minRetainedCushion:
        'de standaard minimale cushion van {amount} die na een payout blijft staan',
    ruleSource: {
        'General derivation for any plan': 'de algemene afleiding van sizing',
        'Hard Rule 1': 'je exitregel (alleen take profit of stop)',
        'Hard Rule 2': 'je standaard minimale cushion',
        'Hard Rule 3': 'je regel voor eval-sizing',
        'Hard Rule 4': 'je regel voor de daily profit cap',
        'Hard Rule 5': 'je vaste funded risico',
        'Hard Rule 6': 'je regel van één trade per venster',
        'Hard Rule 7': 'je regel om funded te blijven',
        'Hard Rule 8': 'je funded doel voor netto per maand',
        'HIS NUMBERS': 'je geteste edge',
        'Live account (NOT replaceable)': 'je sizing voor het live account',
        'PAYOUT SIZING': 'je payoutgrootte',
        'Reassessment cadence': 'je ritme van herbeoordelen',
        'THE OPTIMAL EVAL LADDER': 'je evaluatieladder',
    },
};
