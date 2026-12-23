import { type propEngineAdvisorValueAssumptionMessages } from '~/lib/i18n/messages/en/propEngine/advisor/valueAssumption';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorValueAssumptionMessages: Translated<
    typeof propEngineAdvisorValueAssumptionMessages
> = {
    documentedRequest:
        'Gedocumenteerde aanvraag {request} uit {source, select, rulebook {de payoutgrootte van het regelboek} other {je ingevulde payout-aanvraag}}',
    documentedRequestRaised:
        'Gedocumenteerde aanvraag {request} uit {source, select, rulebook {de payoutgrootte van het regelboek} other {je ingevulde payout-aanvraag}}, verhoogd van {requested} naar het minimum van de firm',
    equalSessions:
        '{sessions, plural, one {# gelijke winstsessie} other {# gelijke winstsessies}}: {reasons}',
    firstPayoutTaken:
        'Gaat uit van de eerste payout vanuit de stand waarin de eerste payout is toegestaan: {debited} verlaat het account en jij ontvangt {received}, saldo daarna {balance}',
    horizon:
        'Verwachte cash vanuit elke stand over {days} funded dagen, {trials} simulaties met seed {seed}, getoond met de standaardfout; de evalfase is beperkt tot {evalDays} dagen',
    oneTradePerSession:
        'Eén gesloten trade per sessie, elk afgesloten met hetzelfde dagslot als een gesimuleerde sessie; dit is een gestileerde stand, geen pad met de sizing van je regelboek',
    rebuyLagMeasured: 'Wachttijd tussen accounts gemeten op {days} dagen',
    rebuyLagZero: 'Wachttijd tussen accounts aangenomen op nul dagen',
    retainedCushion:
        'Behouden cushion {cushion} die na elke payout blijft staan, uit {basis}',
    retainedCushionRaised:
        'Behouden cushion {cushion} die na elke payout blijft staan, uit {basis}, verhoogd naar de eigen ondergrens van het plan vanaf {requested}',
    sessionReason: {
        consistency:
            'de funded consistency-regel vraagt minstens {sessions} sessies zodat geen dag boven zijn aandeel als beste dag uitkomt',
        dayGate:
            '{sessions, plural, one {de dageneis van het plan voor de payout vraagt # sessie} other {de dageneis van het plan voor de payout vraagt # sessies}}',
        extra: '{sessions, plural, one {er was # extra sessie} other {er waren # extra sessies}} nodig omdat minder sessies niet elke payouteis konden halen binnen een winst van {multiple}x de accountgrootte',
    },
    settlement:
        'Voor de gedocumenteerde aanvraag schrijft de engine {debited} van het account af en ontvang jij {received}',
    sizingComparison:
        'Met je funded sizing zou {session} per sessie {wins, plural, one {# take-profit-winst} other {# take-profit-winsten}} van {takeProfit} vragen, {isAboveCap, select, yes {boven} other {binnen}} je limiet van {tradesPerDay} trades per dag, en de hele winst vraagt bij die limiet minstens {days, plural, one {# handelsdag} other {# handelsdagen}}',
    strategy:
        'Strategie uit je regelboek: winstpercentage {winrate}%, R:R {rr}, funded risico {risk} en take-profit {takeProfit} per trade, hoogstens {tradesPerDay} trades per dag',
    totalProfit:
        'Totale winst {total}, {perSession} per sessie: het kleinste totaal dat de zoekopdracht vond dat elke payouteis haalt en na de aanvraag de behouden cushion laat staan',
};
