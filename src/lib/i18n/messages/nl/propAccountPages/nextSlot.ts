import { type nextSlotPageMessages } from '~/lib/i18n/messages/en/propAccountPages/nextSlot';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchNextSlotPageMessages: Translated<
    typeof nextSlotPageMessages
> = {
    assumptions: {
        commission: 'Commissie: {amount} per trade.',
        commissionZero:
            'Commissie telt niet mee, dus de cijfers zijn iets te hoog.',
        evalMode: {
            ladder: 'een ladder',
            'max-risk': 'het meeste dat het plan toestaat',
        },
        evalSizing: 'Risico in de eval: {mode}.',
        funded: 'Funded: {risk} risico en {takeProfit} take profit per trade, tot {trades, select, 1 {1 trade} other {{trades} trades}} per dag, stoppen {stopRule}.',
        label: 'Wat wordt gebruikt',
        payoutRule:
            'Payouts ({sources}): elk {request}, of het minimum van de firm als dat hoger is. Er blijft minstens {cushion} in het account ({minimumRule}: {minimumCushion}).',
        rebuyLag:
            'Dagen tot je een nieuw account koopt: {days}, het gemiddelde van je eigen accounts.',
        rebuyLagAssumed:
            'Een verloren account wordt dezelfde dag vervangen, omdat je er nog geen hebt vervangen.',
        run: '{trials} simulaties (nummer {seed}), tot {evalDays} evaldagen en {fundedDays} funded dagen.',
        stopRule: {
            'after-k-losses': 'na een aantal verliezen',
            'after-target': 'bij een winstdoel',
            'day-green': 'zodra de dag winst heeft',
            'first-win': 'na de eerste winst',
            none: 'nooit',
        },
        strategy:
            'Je trades: {winRate} winstpercentage, {rr}:1 opbrengst/risico, tot {trades, select, 1 {1 trade} other {{trades} trades}} per dag in de eval.',
    },
    capacity:
        'Je handelt {used} van {limit} accounts per dag; ruimte voor nog {remaining}. Een copy group telt één keer.',
    columns: {
        allocatable: 'Accounts om te kopen',
        'batch-loss': 'Kans om je bankroll te verliezen',
        'credit-free': 'Uitbetaald per maand',
        'cycle-net': 'Netto per cyclus',
        'documented-net': 'Netto per maand',
        'documented-rank': 'Plaats bij jouw payoutbedrag',
        'free-slots': 'Accounts die nog mogen',
        'no-payout': 'Kans op geen payout',
        'optimum-bust': 'Verloren bij het beste payoutbedrag',
        'optimum-net': 'Netto bij het beste payoutbedrag',
        'optimum-rank': 'Plaats bij het beste payoutbedrag',
        'optimum-request': 'Beste payoutbedrag',
        'per-screen-hour': 'Netto per schermuur',
        plan: 'Plan',
        'plan-reason': 'Reden',
        rank: 'Plaats',
        request: 'Jouw payoutbedrag',
    },
    controls: {
        objective: 'Doel',
        rankBy: 'Rangschikken op',
        screenHour: 'Netto per schermuur',
    },
    emptyDescription: 'Alle plannen staan hieronder met de reden.',
    emptyTitle: 'Nu geen plan om te kopen',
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
    lead: 'Welk plan je het beste als volgende koopt, gesorteerd op verwacht netto per maand.',
    listed: {
        badge: 'Niet gecontroleerd',
        excluded: {
            description: 'Plannen die niet in de lijst staan, met de reden.',
            title: 'Weggelaten',
        },
        pending: {
            description: 'Deze plannen worden nog berekend.',
            title: 'Wordt berekend',
        },
        refused: {
            description: 'Deze plannen konden niet worden berekend.',
            title: 'Niet berekend',
        },
        unverified: {
            description:
                'Niet alle regels van deze firms zijn gecontroleerd, dus de cijfers kunnen te hoog zijn.',
            title: 'Regels niet gecontroleerd',
        },
        why: 'Waarom {firm} niet is gecontroleerd',
    },
    loadFailed: 'Deze pagina kon niet worden geladen',
    metaDescription:
        'Welk plan je het beste als volgende koopt, gesorteerd op verwacht netto per maand.',
    metaTitle: 'Volgende plek',
    missingRequest: 'dit plan is niet berekend',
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
    progress: {
        detail: 'De volgorde kan nog veranderen.',
        title: '{computed} van {requested} plannen berekend.',
    },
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
    rowAssumptions: '{plan}: {sizing}; {labels}.',
    sizing: {
        'instrument-stop': 'Met je instrument en stop',
        unsized: 'Zonder hele contracten',
    },
    sort: {
        hour: 'Netto per maand gedeeld door de uren die je handelt. Het doel beslist alleen als plannen gelijk zijn.',
        needsHours:
            'Vul eerst in je regelboek in hoeveel uren en accounts je handelt.',
        objective: 'Gesorteerd op het doel hierboven.',
    },
    title: 'Volgende plek',
    transferNotes: 'Wanneer de firm dit plan live zet',
    wrongResult: 'de berekening gaf geen resultaat',
};
