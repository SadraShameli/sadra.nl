import { type propEngineAdvisorAssumptionMessages } from '~/lib/i18n/messages/en/propEngine/advisor/assumption';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorAssumptionMessages: Translated<
    typeof propEngineAdvisorAssumptionMessages
> = {
    cumulativePayoutTrigger:
        'Een account gaat live zodra het {amount} heeft uitbetaald ({url}, {fetchedOn}: “{quote}”). {continuation}',
    kind: {
        'calendar-anchor-missing':
            'Er is nog geen datum van een trade of payout, dus de dagen tot een payout beginnen bij nul.',
        'calendar-week-progress-defaulted':
            'Het is niet bekend of je deze week hebt gehandeld, dus de week begint bij nul.',
        'contract-cap-instrument-assumed':
            'De contractlimiet is een schatting, omdat je geen instrument koos.',
        'cumulative-payout-defaulted':
            'Je hebt je payouts in totaal niet ingevuld, dus ze tellen als nul.',
        'cumulative-qualifying-days-assumed':
            'De payoutdagen zijn zoals je ze hebt ingevuld.',
        'cycle-best-day-profit-assumed-worst-case':
            'Je hebt je beste dag niet ingevuld, dus alle winst telt als één dag.',
        'dashboard-floor-mismatch':
            'Je firm toont een hogere drawdownlimiet dan de regels, dus de hogere wordt gebruikt.',
        'elapsed-days-approximated-from-trading-days':
            'De dagen sinds je begon zijn een schatting op basis van je handelsdagen.',
        'eval-best-day-profit-defaulted':
            'Je hebt je beste dag in de eval niet ingevuld, dus de consistentieregel is niet gecontroleerd.',
        'firm-payout-count-not-checked':
            'De payouts van je andere accounts bij deze firm tellen niet mee.',
        'funded-resets-from-events':
            'Het aantal resets is zoals je het hebt vastgelegd.',
        'gross-only-payouts': 'Een payout zonder nettobedrag telt bruto mee.',
        'ladder-step-widened':
            'Er worden minder ladders vergeleken om het snel te houden.',
        'last-payout-balance-assumed-current':
            'Je hebt het saldo na je laatste payout niet ingevuld, dus je huidige saldo wordt gebruikt.',
        'live-model-approximation':
            'De liveregels zijn de algemene van de firm.',
        'live-not-modeled': 'De liveregels van dit plan zijn niet bekend.',
        'live-start-balance-defaulted':
            'Je hebt het livesaldo aan het begin niet ingevuld, dus het gebruikelijke wordt gebruikt.',
        'live-transfer-hazard-not-priced':
            'De kans om live te gaan uit je regelboek telt hier niet mee.',
        'live-triggers-not-checked':
            'Er is niet gecontroleerd wanneer de firm een account live zet, dus de cijfers kunnen te hoog zijn.',
        'no-holiday-calendar': 'Feestdagen tellen als handelsdagen.',
        'payouts-taken-defaulted':
            'Je hebt je aantal payouts niet ingevuld, dus dat telt als nul.',
        'peak-order-assumed':
            'Je hebt de drawdownlimiet na je laatste payout niet ingevuld, dus de strengste wordt gebruikt.',
        'peak-profit-approximated':
            'Je hoogste winst is een schatting op basis van je saldo’s.',
        'peak-replaced-by-dashboard-floor':
            'Je hebt je hoogste saldo niet ingevuld, dus de drawdownlimiet van de firm wordt gebruikt.',
        'pending-payout-assumed-in-balance':
            'Een payout op of voor de datum van je saldo gaat er niet nog een keer af.',
        'pending-payout-deducted':
            'Een payout na je saldo is ervan afgetrokken.',
        'percent-candidates-left-out':
            'Risico’s die met je buffer meebewegen hebben een stop nodig, dus die zijn weggelaten.',
        'position-sizing-unspecified':
            'Zonder instrument en stop worden risico’s niet op hele contracten afgerond.',
        'qualifying-days-defaulted':
            'Je hebt je payoutdagen niet ingevuld, dus die tellen als nul.',
        'rebuy-lag-assumed':
            'Een verloren account wordt dezelfde dag vervangen.',
        'topstep-lfa-progress-defaulted':
            'Je voortgang in het live account van Topstep is hier niet bekend.',
        'topstep-live-reserve-defaulted':
            'Je livereserve bij Topstep is hier niet bekend.',
        'trading-days-defaulted':
            'Je hebt je handelsdagen niet ingevuld, dus die tellen als nul.',
    },
    labelled: '{label}. {assumption}',
    ladderGridStep: '{widened} De risico’s verschillen steeds {step}.',
    sizing: {
        'live-day-policy-undocumented':
            'Je regelboek zegt niet wanneer je met een live account voor de dag stopt.',
        'no-commission': 'Commissie telt niet mee.',
        'no-profit-ceiling': 'Er is geen winst om bij te stoppen.',
        'rungs-assume-earlier-losses':
            'Elke volgende trade telt de eerdere als verloren.',
        'wins-add-no-loss-room':
            'Winst geeft je geen extra ruimte om te verliezen.',
    },
};
