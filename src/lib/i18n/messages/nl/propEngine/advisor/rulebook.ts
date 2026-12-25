import { type propEngineAdvisorRulebookMessages } from '~/lib/i18n/messages/en/propEngine/advisor/rulebook';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorRulebookMessages: Translated<
    typeof propEngineAdvisorRulebookMessages
> = {
    customRule: 'Je eigen regel (wijkt af bij {sources})',
    documentedRule: 'Jouw regel',
    minRetainedCushion: 'de standaardbuffer van {amount} na een payout',
    ruleSource: {
        'General derivation for any plan':
            'hoe het risico per trade wordt gekozen',
        'Hard Rule 1': 'alleen uitstappen bij de take profit of de stop',
        'Hard Rule 2': 'de buffer die na een payout blijft staan',
        'Hard Rule 3': 'het risico in een eval',
        'Hard Rule 4': 'de winst om voor de dag te stoppen',
        'Hard Rule 5': 'het vaste risico op een funded account',
        'Hard Rule 6': 'één trade per tijdvak',
        'Hard Rule 7': 'funded blijven',
        'Hard Rule 8': 'het doel voor netto per maand',
        'HIS NUMBERS': 'je winstpercentage en opbrengst/risico',
        'Live account (NOT replaceable)': 'het risico op een live account',
        'PAYOUT SIZING': 'het bedrag per payout',
        'Reassessment cadence': 'hoe vaak je je regels bekijkt',
        'THE OPTIMAL EVAL LADDER': 'de ladder voor evals',
    },
};
