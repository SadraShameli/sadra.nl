import { type propEngineAdvisorObjectiveMessages } from '~/lib/i18n/messages/en/propEngine/advisor/objective';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorObjectiveMessages: Translated<
    typeof propEngineAdvisorObjectiveMessages
> = {
    label: {
        'cycle-cash': 'cash per cyclus',
        'monthly-net': 'netto per maand',
        'ruin-first': 'ruin first',
    },
    ruinFirstNotApplicable:
        'RuinFirst rangschikt alleen de plannen om hierna te kopen: evals riskeren het meeste dat de beperkingen toelaten, voor snelheid tot funded in plaats van slagingspercentage, en funded risico is een vast bedrag dat niet door een doel wordt gekozen. Sizing sorteren op ruin first zou voorzichtige eval-sizing aanraden, dus evalrungs, funded risico en gedocumenteerde regels blijven sorteren op MonthlyNet.',
    text: {
        'cycle-cash':
            'Sorteert op verwachte cash per cyclus van eval tot funded, een benadering voor de evalfase.',
        'monthly-net': 'Sorteert op verwacht netto per maand.',
        'ruin-first':
            'Rangschikt alleen de plannen om te kopen; het bepaalt nooit evalrungs of funded risico.',
        'speed-to-funded':
            'Sorteert op snelheid tot funded, niet op verwacht netto per maand.',
    },
};
