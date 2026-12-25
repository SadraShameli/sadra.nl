import { type nextSlotPageMessages } from '~/lib/i18n/messages/en/propAccountPages/nextSlot';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchNextSlotPageMessages: Translated<
    typeof nextSlotPageMessages
> = {
    assumptions: {
        belowTable: 'Onder de tabel staat alles waarmee is gerekend.',
        commission: 'Commissie: {amount} per trade.',
        commissionZero:
            'Commissie telt niet mee, dus de cijfers zijn iets te hoog.',
        evalMode: {
            ladder: 'een ladder',
            'max-risk': 'het meeste dat het plan toestaat',
        },
        evalSizing: 'Risico in de eval: {mode}.',
        funded: 'Funded: {risk} risico en {takeProfit} take profit per trade, tot {trades, select, 1 {1 trade} other {{trades} trades}} per dag, {stopRule}.',
        label: 'Alles waarmee is gerekend',
        payoutRule:
            'Payouts ({sources}): elk {request}, of het minimum van de firm als dat hoger is. Er blijft minstens {cushion} in het account ({minimumRule}: {minimumCushion}).',
        rebuyLag:
            'Dagen tot je een nieuw account koopt: {days}, het gemiddelde van je eigen accounts.',
        rebuyLagAssumed:
            'Een verloren account wordt dezelfde dag vervangen, omdat je er nog geen hebt vervangen.',
        run: '{trials} simulaties, tot {evalDays} evaldagen en {fundedDays} funded dagen.',
        stopRule: {
            'after-k-losses': 'stoppen na een aantal verliezen',
            'after-target': 'stoppen bij een winstdoel',
            'day-green': 'stoppen zodra de dag winst heeft',
            'first-win': 'stoppen na de eerste winst',
            none: 'zonder dagstop',
        },
        strategy:
            'Je trades: {winRate} winstpercentage, {rr}:1 opbrengst/risico, tot {trades, select, 1 {1 trade} other {{trades} trades}} per dag in de eval.',
    },
    before: {
        full: {
            detail: 'Je handelt al {used} van {limit} accounts per dag. Een copy group telt één keer. Stop eerst met een account, of wijzig het aantal in je regelboek.',
            title: 'Geen ruimte voor nog een account',
        },
        noCapacity: {
            detail: 'Vul in je regelboek in hoeveel accounts je per dag kunt handelen om hier te zien of er ruimte is.',
            title: 'Je daglimiet is niet ingesteld',
        },
        room: {
            detail: 'Je handelt {used} van {limit} accounts per dag. Een copy group telt één keer.',
            title: 'Ruimte voor nog {count, plural, one {{count, number} account} other {{count, number} accounts}}',
        },
        title: 'Voordat je koopt',
        unranked: {
            detail: 'Bij deze firms is niet bekend wanneer ze een account live zetten, of hoeveel accounts ze toestaan. Door allebei kunnen je payouts eerder stoppen dan berekend. Vergelijk de cijfers hieronder, en vraag de firm naar deze twee regels voordat je koopt.',
            title: 'Nog geen plan staat op volgorde',
        },
    },
    columns: {
        allocatable: 'Accounts om te kopen',
        'batch-loss': 'Kans om je bankroll te verliezen',
        'credit-free': 'Netto zonder open payouts',
        'cycle-net': 'Netto per cyclus',
        'documented-net': 'Netto per maand',
        'documented-rank': 'Plaats bij jouw payoutbedrag',
        'free-slots': 'Accounts die nog mogen',
        margin: 'Marge',
        'no-payout': 'Kans op geen payout',
        'optimum-bust': 'Verloren bij het beste payoutbedrag',
        'optimum-net': 'Netto bij het beste payoutbedrag',
        'optimum-rank': 'Plaats bij het beste payoutbedrag',
        'optimum-request': 'Beste payoutbedrag',
        'per-screen-hour': 'Netto per schermuur',
        plan: 'Plan',
        rank: 'Plaats',
        request: 'Jouw payoutbedrag',
        size: 'Grootte',
    },
    engineFailed: 'Niet alle plannen konden worden berekend',
    label: {
        documentedPolicy: 'Jouw regels',
        freshStart: 'Nieuw account',
        fullRequestOnly: 'Payouts van {amount}',
        lifetimeCap:
            'Hoogstens {payouts, select, 1 {1 payout} other {{payouts} payouts}}',
        liveTriggersNotChecked: 'Regels voor live gaan niet gecontroleerd',
        noCountTrigger: 'Geen limiet op het aantal payouts',
        payoutSizeOptimum: 'Beste payoutbedrag',
        rebuyLagAssumed: 'Nieuw account op dezelfde dag',
        rebuyLagMeasured:
            'Nieuw account na {days, select, 1 {1 dag} other {{days} dagen}}',
        retainedCushion: 'Houdt {amount} in het account',
        retainedCushionRaised:
            'Houdt {amount} in het account in plaats van {requested}',
        trials: '{trials} simulaties',
    },
    lead: 'Welk account je nu het beste kunt kopen.',
    listed: {
        all: 'Alle plannen',
        description: 'Wat elk plan gemiddeld oplevert met je regelboek.',
        others: 'Andere plannen',
    },
    loadFailed: 'Deze pagina kon niet worden geladen',
    missingRequest: 'dit plan is niet berekend',
    needsHours:
        'Vul in je regelboek in hoeveel uren en accounts je handelt om op netto per schermuur te sorteren.',
    note: {
        belowMinimumCushion:
            'Je houdt minder over dan de {amount} die je standaardregels vragen ({rule}).',
        capacityLimited: 'Je handelt al zoveel accounts per dag als je kunt.',
        creditSensitive:
            'Als je alleen telt wat is uitbetaald, is een ander payoutbedrag het beste.',
        evaluationsInFlight:
            '{count, plural, one {{evaluations} eval} other {{evaluations} evals}} op dit plan {count, plural, one {kan} other {kunnen}} nog funded worden.',
        firmMinimum:
            'De minimale payout van de firm is {minimum}, meer dan jouw {requested}.',
        nonPositiveCycle: 'Een poging verliest gemiddeld geld.',
        nonPositiveMonthly: 'Met dit plan verdien je per maand niets.',
        optimumDiffers:
            'Het beste payoutbedrag is {optimum} in plaats van jouw {documented}. Je verliest het account dan in {optimumBust} van de pogingen, in plaats van {documentedBust} ({sizes} bedragen vergeleken).',
        optimumSame: 'Je payoutbedrag van {amount} is het beste.',
        scaleGateNotMet:
            'Groter dan je bij deze firm hebt, en daar ben je nog niet klaar voor (nog {conditions} punten).',
        scaleThresholdsNotSet:
            'Groter dan je bij deze firm hebt. Vul in je regelboek in wanneer je daar klaar voor bent.',
    },
    objective: {
        automatic:
            'Automatisch gekozen, omdat je bankroll onder de grens in je regelboek ligt.',
        chosen: 'Door jou gekozen.',
        chosenOverAutomatic:
            'Door jou gekozen. Je regelboek zou {objective} kiezen.',
        needsBankroll:
            'Vul eerst je bankroll in. Tot dan is de lijst gesorteerd op netto per maand.',
        notApplied:
            'De lijst is nu gesorteerd op netto per schermuur, dus {objective} beslist alleen als plannen gelijk zijn.',
    },
    progress:
        '{computed} van {requested} plannen berekend. De volgorde kan nog veranderen.',
    rankBy: 'Sorteren op',
    rankedTitle: 'Plannen om te kopen',
    rankingBasis: {
        'cycle-cash':
            'Gesorteerd op netto per cyclus, daarna op netto per maand.',
        'monthly-net': 'Gesorteerd op netto per maand.',
        'ruin-first':
            'Gesorteerd op de kans om je bankroll te verliezen, de laagste eerst, daarna op netto per maand.',
        screenHour: 'Gesorteerd op netto per schermuur.',
    },
    rankOf: '{rank} van {total}',
    reason: {
        'cap-scope-unverified': 'Accountlimiet onbekend.',
        'live-trigger-discretionary': 'Kan altijd live gaan.',
        'live-trigger-unverified': 'Overgang naar live onbekend.',
    },
    rowAssumptions: '{plan}: {sizing}; {labels}.',
    sizing: {
        'instrument-stop': 'Met je instrument en stop',
        unsized: 'Zonder hele contracten',
    },
    transferNotes: 'Wanneer de firm dit plan live zet',
    wrongResult: 'de berekening gaf geen resultaat',
};
