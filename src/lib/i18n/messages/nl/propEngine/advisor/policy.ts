import { type propEngineAdvisorPolicyMessages } from '~/lib/i18n/messages/en/propEngine/advisor/policy';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorPolicyMessages: Translated<
    typeof propEngineAdvisorPolicyMessages
> = {
    disclosure: {
        'commission-covered-target':
            'Met een commissie boven nul krijgt een gesimuleerde evaluatietrade die beperkt is door het resterende doel zo’n grootte dat de winst ook de commissie van elke trade van die dag dekt plus een cent afronding, zodat de nettowinst het doel haalt; deze trade kan een paar dollar boven de gedocumenteerde rung zonder commissie liggen.',
        'day-start-context':
            'Elke gesimuleerde dag bepaalt de sizing uit de cushion, de dagelijkse verliesruimte en het resterende doel aan het begin van de dag, en volgt daarna die dag de regel; een intraday trailing ondergrens die tijdens de dag beweegt wordt pas de volgende dag opnieuw gelezen.',
        'post-target-smallest-placeable-risk':
            'Zodra het evaluatiedoel is bereikt maar het slagen nog wacht op dagen of consistency, plaatst de simulatie één trade per dag met het kleinste plaatsbare risico: één contract van het engine-instrument bij zijn stop, of $\u{A0}1 zonder instrument.',
    },
    timelineGap: {
        'cumulative-payout-trigger':
            'De portfoliotijdlijn simuleert de bevestigde trigger van de firm op het payouttotaal niet, dus hij stuurt nooit een account live zodra de payouts dat bedrag bereiken; de waarderuns van het account rekenen die wel mee.',
        'funded-rr-differs-from-strategy-rr':
            'De portfoliotijdlijn heeft één reward-to-risk-verhouding voor zowel de eval als de funded fase; een funded rr die afwijkt van de strategie-rr in het regelboek wordt niet gevolgd, dus de tijdlijn gebruikt de strategie-rr ook voor de funded fase.',
        'intraday-path-steps-per-r':
            'De portfoliotijdlijn heeft geen invoer voor de fijnheid van de intraday path-walk, dus de padstappen uit het enginebeleid van een plan met intraday trailing drawdown worden hier niet gevolgd.',
        'live-account-money':
            'Nadat een uitbetaalde payout een account live zet, telt de portfoliotijdlijn niets van het live account mee en begint er een nieuwe evaluatie op die plek; de waarderuns van het account rekenen het live account mee waar het is gemodelleerd.',
        'rebuy-lag-days':
            'De portfoliotijdlijn heeft geen invoer voor de wachttijd bij opnieuw kopen, dus een gemeten wachttijd uit het enginebeleid wordt hier niet gevolgd.',
    },
};
