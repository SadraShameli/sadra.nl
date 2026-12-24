import { type accountDetailRiskCheckMessages } from '~/lib/i18n/messages/en/propAccountDetail/riskCheck';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailRiskCheckMessages: Translated<
    typeof accountDetailRiskCheckMessages
> = {
    basis: {
        entered:
            'Beoordeeld met de {wins, plural, one {{wins, number} gewonnen trade} other {{wins, number} gewonnen trades}} en {losses, plural, one {{losses, number} verloren trade} other {{losses, number} verloren trades}} die hierboven zijn ingevuld.',
        invalid:
            'Beoordeeld als de eerste trade van de dag: de aantallen gewonnen en verloren trades hierboven zijn niet geldig ingevuld.',
        none: 'Beoordeeld als de eerste trade van de dag: hierboven zijn geen gewonnen of verloren trades ingevuld.',
    },
    field: {
        losses: 'Verloren trades vandaag',
        risk: 'Voorgesteld risico ($)',
        wins: 'Gewonnen trades vandaag',
    },
    invalidCounts:
        'Vul de aantallen gewonnen en verloren trades in als hele getallen van 0 tot en met {max}.',
    invalidRisk:
        'Vul een risico in boven {zero} en tot en met {max}, in hele centen.',
    logViolation: 'Overtreding vastleggen',
    notRun: 'De risicocheck kon niet worden uitgevoerd voor dit account.',
    placement: 'De gedocumenteerde rung is {reason}.',
    recordedRisk: 'Vastgelegd werkelijk risico {risk}',
    recordedViolations: 'de vastgelegde overtredingen',
    verdict: {
        aboveRung: '{excess} boven de gedocumenteerde rung van {rung}.',
        aboveStoppedPlan:
            'Het gedocumenteerde plan is voor vandaag gestopt{stop, select, none {} other { ({stop})}}; dit risico ligt er {excess} boven.',
        aboveSuggested:
            'Binnen de gedocumenteerde rung, maar {excess} boven het risico dat de engine voorstelt.',
        withinPlan: 'Binnen je gedocumenteerde plan.',
    },
    violationRecorded: 'Overtreding vastgelegd',
};
