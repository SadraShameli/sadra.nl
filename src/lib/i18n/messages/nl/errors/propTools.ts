import { type propToolsErrorMessages } from '~/lib/i18n/messages/en/errors/propTools';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropToolsErrorMessages: Translated<
    typeof propToolsErrorMessages
> = {
    copyGroup: {
        mixedBasis:
            'De leden van een copy group moeten {basis, select, commission {dezelfde commissie per round trip} fundedHorizonDays {dezelfde funded horizon} intradayPathStepsPerR {dezelfde intraday-resolutie} rrRatio {dezelfde reward:risk} other {hetzelfde winstpercentage}} hebben om één reeks uitkomsten te handelen, maar ze verschillen: {values}.',
        noMembers: 'een copy group heeft minstens één lid nodig',
        planNotFound: 'Plan "{plan}" niet gevonden bij firm "{firm}".',
    },
    copySplit: {
        duplicate: 'een split komt meer dan één keer voor',
        empty: 'vul minstens één split in, bijvoorbeeld 1, 2, 10',
        splitRange:
            'elke split moet een heel aantal accounts zijn van 1 tot en met {max}',
        tooMany: 'vul hoogstens {max} splits in',
        totalRisk: 'het totale risico moet een positief dollarbedrag zijn',
    },
    ladder: {
        emptyGrid: 'Het raster is leeg. Verruim het risicobereik of de stap.',
        planNotFound: 'Plan niet gevonden bij firm "{firm}".',
        workerFailed: 'Het zoeken naar ladders is op de achtergrond mislukt.',
    },
    link: {
        discount:
            '{field, select, act {de korting op activatiekosten} eval {de korting op evalkosten} msub {de korting op het maandabonnement} other {de korting op resetkosten}} moet tussen {min, number}% en {max, number}% liggen',
        entry: '{item, select, scenario {scenario} other {portfoliorij}} {position}: {issue}',
        entryInvalid:
            '{item, select, scenario {scenario} other {portfoliorij}} {position} is geen {item, select, scenario {labscenario} other {portfoliorij}}',
        field: {
            accounts:
                'het aantal accounts moet een heel getal zijn van {min, number} tot en met {max, number}',
            correlation: 'het lab kent deze accountmodus niet',
            count: 'het aantal moet een heel getal van 1 of meer zijn',
            dayStop: 'het lab kent deze dagstopregel niet',
            firmId: 'firm moet tekst zijn',
            groups: 'het aantal groepen moet een heel getal zijn van 1 tot en met het aantal accounts',
            id: 'id moet tekst zijn',
            instrument: 'instrument moet leeg zijn of een van {symbols}',
            label: 'naam moet tekst zijn',
            linkActivationDiscount:
                'de gekoppelde activatiekorting moet aan of uit staan',
            planId: 'plan moet tekst zijn',
            riskPerTrade:
                'het risico per trade moet tussen {min, number, usd} en {max, number, usd} liggen',
            rrRatio:
                'reward:risk moet tussen {min, number} en {max, number} liggen',
            stopPoints:
                'de stop moet leeg zijn of tussen {min, number} en {max, number} punten liggen',
            tradesPerDay:
                'het aantal trades per dag moet een heel getal zijn van {min, number} tot en met {max, number}',
            winrate: 'het winstpercentage moet tussen {min}% en {max}% liggen',
        },
        instrumentStopPair:
            'instrument en stop in punten moeten allebei zijn ingevuld of allebei leeg zijn',
        notPortfolio:
            'de parameter voor het portfolio is geen lijst met portfoliorijen',
        notScenarioList:
            'de parameter voor het lab is geen lijst met scenario’s',
        planNotOffered: '{firm} biedt dit plan niet aan',
        scenarioCount:
            'de parameter voor het lab moet 1 tot en met {max, number} scenario’s bevatten',
        unknownDayStop: 'de calculator kent deze dagstopregel niet',
        unknownFirm: 'de calculator kent deze firm niet',
        unreadable:
            'de parameter voor {parameter, select, ds {de dagstopregel} dp {de eval-ladder} pf {het portfolio} other {het lab}} is geen leesbare base64-JSON',
        unusableEvalLadder: 'de calculator kan deze eval-ladder niet gebruiken',
    },
    portfolio: {
        accountsCapped: 'Het maximum bij {firm} is {max}.',
        pickPlan: 'Kies een plan dat deze firm aanbiedt.',
    },
    scenario: {
        nameTooLong: 'Namen mogen hoogstens {max} tekens hebben.',
        queryTooLong:
            'De link van dit scenario heeft meer dan {limit, number} tekens, dus hij kan niet in je account worden opgeslagen.',
    },
    simulation: {
        failed: 'De simulatie kon met deze invoer niet draaien, dus er is geen resultaat om te tonen. Wijzig een invoer om hem opnieuw te draaien.',
        incompleteBatch: 'De simulatiereeks gaf onvolledige resultaten terug.',
        invalidResponse: 'Ongeldig antwoord van de simulatie.',
        noLifetimeCap: 'Dit plan heeft geen dollarlimiet op payouts in totaal.',
        planRulesChanged:
            'De planregels zijn veranderd. Herlaad de pagina voordat je simuleert.',
        planUnavailable: 'Het gekozen plan is niet beschikbaar.',
        workerFailed: 'De simulatie is op de achtergrond mislukt.',
    },
    worker: {
        backgroundFailed: 'De berekening op de achtergrond is mislukt.',
        planNotFound:
            '{worker}: geen plan bij firm "{firm}" met code "{serial}"',
        toolsFailed: 'De berekening van de tools is op de achtergrond mislukt.',
        unavailable: 'Web workers zijn niet beschikbaar in deze browser.',
        unexpectedLabResponse:
            'Het strategielab kreeg een onverwacht antwoord van de berekening op de achtergrond.',
        unknown: 'Onbekende fout in de berekening op de achtergrond.',
    },
};
