import { type accountDetailRiskCheckMessages } from '~/lib/i18n/messages/en/propAccountDetail/riskCheck';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailRiskCheckMessages: Translated<
    typeof accountDetailRiskCheckMessages
> = {
    accountLost: 'Verlies je deze trade, dan verlies je het account.',
    basis: {
        entered:
            'Met vandaag {wins, plural, one {{wins, number} gewonnen trade} other {{wins, number} gewonnen trades}} en {losses, plural, one {{losses, number} verloren trade} other {{losses, number} verloren trades}}.',
        invalid:
            'Als eerste trade van de dag, omdat de aantallen hierboven niet kloppen.',
        none: 'Als eerste trade van de dag.',
    },
    field: {
        losses: 'Verloren trades vandaag',
        risk: 'Risico dat je wilt nemen ($)',
        wins: 'Gewonnen trades vandaag',
    },
    invalidCounts: 'Vul hele getallen van 0 tot {max} in.',
    invalidRisk: 'Vul een bedrag boven {zero} in, tot {max}.',
    logViolation: 'Overtreding toevoegen',
    notRun: 'Dit kon voor dit account niet worden gecontroleerd.',
    placement: 'Jouw regel {reason}.',
    recordedRisk: 'Je echte risico was {risk}',
    recordedViolations: 'je overtredingen',
    remaining:
        'Verlies je deze trade, dan is er nog {amount} van je buffer over.',
    verdict: {
        aboveRung: '{excess} meer dan jouw regel van {rung}.',
        aboveStoppedPlan:
            'Je regels zeggen: stop voor vandaag{stop, select, none {} other { ({stop})}}; dit is {excess} te veel.',
        aboveSuggested:
            'Binnen je regels, maar {excess} meer dan volgens de simulatie het beste is.',
        withinPlan: 'Binnen je regels.',
    },
    violationRecorded: 'Overtreding toegevoegd.',
    waiting: 'Vul een risico in om te zien of het binnen je regels past.',
};
