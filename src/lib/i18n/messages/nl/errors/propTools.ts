import { type propToolsErrorMessages } from '~/lib/i18n/messages/en/errors/propTools';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropToolsErrorMessages: Translated<
    typeof propToolsErrorMessages
> = {
    copyGroup: {
        mixedBasis:
            'De accounts van een copy group moeten {basis, select, commission {dezelfde commissie} fundedHorizonDays {hetzelfde aantal funded dagen} intradayPathStepsPerR {dezelfde stappen binnen een dag} rrRatio {dezelfde opbrengst/risico} other {hetzelfde winstpercentage}} hebben. Nu verschillen ze: {values}.',
        noMembers: 'Een copy group heeft minstens één account nodig',
        planNotFound: '{firm} heeft geen plan “{plan}”.',
    },
    copySplit: {
        duplicate: 'Vul elk aantal maar één keer in.',
        empty: 'Vul minstens één aantal in, bijvoorbeeld 1; 2; 10.',
        splitRange: 'Vul hele aantallen van 1 tot en met {max} in.',
        tooMany: 'Vul hoogstens {max} aantallen in.',
        totalRisk: 'Vul een bedrag boven 0 in.',
    },
    ladder: {
        emptyGrid:
            'Er zijn geen ladders om te vergelijken. Kies een groter bereik of een kleinere stap.',
        planNotFound: '{firm} biedt dit plan niet aan.',
        workerFailed:
            'Het zoeken naar ladders is gestopt. Probeer het opnieuw.',
    },
    link: {
        discount:
            '{field, select, act {de korting op activatiekosten} eval {de korting op evalkosten} msub {de korting op het maandabonnement} other {de korting op resetkosten}} moet tussen {min, number}% en {max, number}% liggen',
        entry: '{item, select, scenario {scenario} other {accountgroep}} {position}: {issue}',
        entryInvalid:
            '{item, select, scenario {scenario} other {accountgroep}} {position} is niet te lezen',
        field: {
            accounts:
                'het aantal accounts moet een heel getal zijn van {min, number} tot en met {max, number}',
            correlation:
                'de manier waarop accounts samen handelen is niet bekend',
            count: 'het aantal moet een heel getal van 1 of meer zijn',
            dayStop: 'de dagstop is niet bekend',
            firmId: 'de firm ontbreekt',
            groups: 'het aantal groepen moet een heel getal zijn van 1 tot en met het aantal accounts',
            id: 'een deel van de link ontbreekt',
            instrument: 'het instrument moet leeg zijn of een van {symbols}',
            label: 'de naam ontbreekt',
            linkActivationDiscount:
                'het is niet duidelijk of de activatie dezelfde korting krijgt',
            planId: 'het plan ontbreekt',
            riskPerTrade:
                'het risico per trade moet tussen {min, number, usd} en {max, number, usd} liggen',
            rrRatio:
                'de opbrengst/risico moet tussen {min, number}:1 en {max, number}:1 liggen',
            stopPoints:
                'de stop moet leeg zijn of tussen {min, number} en {max, number} punten liggen',
            tradesPerDay:
                'het aantal trades per dag moet een heel getal zijn van {min, number} tot en met {max, number}',
            winrate: 'het winstpercentage moet tussen {min}% en {max}% liggen',
        },
        instrumentStopPair:
            'vul het instrument en de stop allebei in, of laat ze allebei leeg',
        notPortfolio: 'de lijst met accounts is niet te lezen',
        notScenarioList: 'de lijst met scenario’s is niet te lezen',
        planNotOffered: '{firm} biedt dit plan niet aan',
        scenarioCount: 'er moeten 1 tot {max, number} scenario’s zijn',
        unknownDayStop: 'de dagstop is niet bekend',
        unknownFirm: 'de firm is niet bekend',
        unreadable:
            '{parameter, select, ds {de dagstop} dp {de evalladder} pf {de lijst met accounts} other {de lijst met scenario’s}} in de link is niet te lezen',
        unusableEvalLadder: 'de evalladder past niet bij dit plan',
    },
    portfolio: {
        accountsCapped: '{firm} staat er hoogstens {max} toe.',
        pickPlan: 'Kies een plan dat deze firm aanbiedt.',
    },
    scenario: {
        nameTooLong: 'Gebruik voor de naam hoogstens {max} tekens.',
        queryTooLong:
            'Dit scenario is te groot om op te slaan: meer dan {limit, number} tekens. Haal een deel van de invoer weg.',
    },
    simulation: {
        failed: 'De simulatie kan met deze invoer niet draaien, dus er is geen resultaat. Wijzig een invoer om het opnieuw te proberen.',
        incompleteBatch: 'De simulatie is niet afgemaakt. Probeer het opnieuw.',
        invalidResponse:
            'Het resultaat van de simulatie kon niet worden gelezen. Probeer het opnieuw.',
        noLifetimeCap: 'Dit plan heeft geen limiet op payouts in totaal.',
        planRulesChanged:
            'De regels van dit plan zijn veranderd. Herlaad de pagina.',
        planUnavailable: 'Dit plan is niet beschikbaar. Kies een ander plan.',
        workerFailed: 'De simulatie is gestopt. Probeer het opnieuw.',
    },
    worker: {
        backgroundFailed: 'De berekening is gestopt. Probeer het opnieuw.',
        copiesAboveLimit:
            'Je kopieert je trades naar {copies} accounts, dus vul minstens {copies} accounts tegelijk in.',
        planNotFound: 'Dit plan is niet gevonden. Herlaad de pagina.',
        toolsFailed: 'De berekening is gestopt. Probeer het opnieuw.',
        unavailable:
            'Deze browser kan de berekeningen niet doen. Gebruik een nieuwere browser.',
        unexpectedLabResponse:
            'Het resultaat van de berekening kon niet worden gelezen. Probeer het opnieuw.',
        unknown: 'De berekening is gestopt. Probeer het opnieuw.',
    },
};
