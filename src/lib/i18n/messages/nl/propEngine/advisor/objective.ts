import { type propEngineAdvisorObjectiveMessages } from '~/lib/i18n/messages/en/propEngine/advisor/objective';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorObjectiveMessages: Translated<
    typeof propEngineAdvisorObjectiveMessages
> = {
    label: {
        'cycle-cash': 'Netto per cyclus',
        'monthly-net': 'Netto per maand',
        'ruin-first': 'Eerst overleven',
    },
    ruinFirstNotApplicable:
        'Deze tabel is gesorteerd op netto per maand, omdat je doel hier geen invloed heeft.',
    text: {
        'cycle-cash':
            'Zet plannen bovenaan die van eval tot funded het meest opleveren.',
        'monthly-net':
            'Zet plannen bovenaan die per maand het meest opleveren.',
        'ruin-first':
            'Sorteert alleen de plannen om te kopen, nooit je risico per trade. Plannen die per poging geld opleveren staan vooraan, de kleinste kans op verlies bovenaan. De andere plannen volgen op netto per maand.',
        'speed-to-funded':
            'Zet de snelste weg naar een funded account bovenaan.',
    },
};
