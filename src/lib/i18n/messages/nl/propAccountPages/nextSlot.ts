import { type nextSlotPageMessages } from '~/lib/i18n/messages/en/propAccountPages/nextSlot';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchNextSlotPageMessages: Translated<
    typeof nextSlotPageMessages
> = {
    assumptions: {
        commission: 'De commissie is {amount} per round trip.',
        commissionZero: 'De commissie is nul, wat optimistisch is.',
        evalMode: {
            ladder: 'ladder',
            'max-risk': 'maximaal risico',
        },
        evalSizing: 'Sizing in de evaluatie uit je regelboek: {mode}.',
        funded: 'Funded fase uit je regelboek: {risk} risico en {takeProfit} take profit per trade, tot {trades} trades per dag, stopregel {stopRule}.',
        label: 'Aannames',
        payoutRule:
            'Payoutregel (uit {sources}): je regelboek vraagt {request} aan, alleen als volledige aanvraag, met een behouden cushion van minstens {cushion} en nooit onder de eigen ondergrens van het plan; een plan waarvan het minimum van de firm boven de aanvraag ligt, draait op dat minimum, en {minimumRule} is {minimumCushion}.',
        rebuyLag:
            'Elk plan, of je het hebt of niet, draait met dezelfde wachttijd bij opnieuw kopen van {days} dagen, het gewogen gemiddelde dat over je plannen is gemeten.',
        rebuyLagAssumed:
            'Elk plan draait met een aangenomen wachttijd bij opnieuw kopen van 0 dagen, wat optimistisch is: je hebt nog geen gemeten vervanging.',
        run: 'Elke run simuleert {trials} simulaties met seed {seed}, tot {evalDays} evaluatiedagen en een funded horizon van {fundedDays} dagen.',
        stopRule: {
            'after-k-losses': 'na een aantal verliezen',
            'after-target': 'na het doel',
            'day-green': 'dag groen',
            'first-win': 'eerste winst',
            none: 'geen',
        },
        strategy:
            'Strategie uit je regelboek: winstpercentage {winRate}, reward:risk {rr}:1, tot {trades} trades per dag in evaluaties.',
    },
    capacity:
        'Capaciteit: {used} van {limit} dagelijkse accounts in gebruik (een copy group telt één keer), {remaining} over.',
    columns: {
        allocatable: 'Te vullen plekken',
        'batch-loss': 'Verliesrisico van de batch bij je bankroll',
        'credit-free': 'Gedocumenteerd, zonder credit',
        'cycle-net': 'Netto per cyclus',
        'documented-net': 'Gedocumenteerd netto per maand, inclusief credit',
        'documented-rank': 'Rang, gedocumenteerd',
        'free-slots': 'Vrije plekken',
        'no-payout': 'P(geen payout) per poging',
        'optimum-bust':
            'Verloren funded accounts bij het optimum, aandeel van alle gesimuleerde pogingen',
        'optimum-net': 'Optimale payoutgrootte, inclusief credit',
        'optimum-rank': 'Rang, optimum',
        'optimum-request': 'Optimale aanvraag',
        'per-screen-hour': 'Netto per schermuur',
        plan: 'Plan',
        'plan-reason': 'Reden per plan',
        rank: 'Rang',
        request: 'Gedocumenteerde aanvraag',
    },
    controls: {
        label: 'Instellingen voor de rangschikking',
        objective: 'Doel',
        screenHour: 'Netto per schermuur',
        sortBy: 'Sorteren op',
    },
    emptyDescription: 'Elk plan staat hieronder met de reden.',
    emptyTitle: 'Geen plan om te rangschikken',
    engineFailed: 'De berekeningen konden niet worden afgerond',
    label: {
        documentedPolicy: 'Gedocumenteerd beleid',
        freshStart: 'Verse start',
        fullRequestOnly: 'Alleen een volledige aanvraag van {amount}',
        lifetimeCap:
            'Limiet van {payouts} payouts in totaal (geverifieerde trigger op aantal)',
        liveTriggersNotChecked:
            'Live-triggers niet gecontroleerd (optimistisch)',
        noCountTrigger: 'Geen live-trigger op aantal (geverifieerd)',
        payoutSizeOptimum: 'Optimale payoutgrootte',
        rebuyLagAssumed:
            'Wachttijd bij opnieuw kopen 0 dagen (aangenomen, optimistisch)',
        rebuyLagMeasured:
            'Wachttijd bij opnieuw kopen {days} dagen (gemeten over je plannen)',
        retainedCushion: 'Behouden cushion {amount} (bepaald door de engine)',
        retainedCushionRaised:
            'Behouden cushion {amount} (door de engine bepaald uit de gevraagde {requested})',
        trials: '{trials} simulaties',
    },
    lead: 'Welk plan je hierna koopt, gerangschikt op gemodelleerd netto per maand per plek onder je gedocumenteerde payoutregel, met de optimale payoutgrootte ernaast. Firms met niet-geverifieerde limieten of live-triggers staan in de lijst, maar worden nooit gerangschikt.',
    listed: {
        badge: 'Niet geverifieerd',
        excluded: {
            description:
                'Plannen die buiten de rangschikking vallen, elk met de reden.',
            title: 'Uitgesloten',
        },
        pending: {
            description: 'Plannen waarvan de berekening nog niet klaar is.',
            title: 'Wordt nog berekend',
        },
        refused: {
            description:
                'Plannen die de engine weigerde of waarvan de berekening mislukte.',
            title: 'Niet te rangschikken',
        },
        unverified: {
            description:
                'Een firm met een niet-geverifieerd bereik van de limiet of live-trigger staat hier met optimistische cijfers en wordt nooit gerangschikt.',
            title: 'Vermeld, niet gerangschikt: niet geverifieerd',
        },
        why: 'Waarom {firm} niet is geverifieerd',
    },
    loadFailed: 'Volgende plek kon niet worden geladen',
    metaDescription:
        'Welk plan van een prop firm je hierna koopt, gerangschikt op gemodelleerd netto per maand per plek binnen je geverifieerde accountlimieten.',
    metaTitle: 'Volgende plek',
    missingRequest: 'voor dit plan is geen berekening aangevraagd',
    note: {
        belowMinimumCushion:
            'De behouden cushion ligt onder {rule} van {amount}.',
        capacityLimited: 'Beperkt door je dagelijkse accountcapaciteit.',
        creditSensitive:
            'De optimale payoutgrootte is gevoelig voor het credit: de cijfers zonder credit zouden een andere aanvraaggrootte kiezen.',
        evaluationsInFlight:
            '{count, plural, one {{evaluations} lopende evaluatie op dit plan kan een funded plek worden.} other {{evaluations} lopende evaluaties op dit plan kunnen funded plekken worden.}}',
        firmMinimum:
            'Het minimum van de firm ({minimum}) ligt boven je aanvraag van {requested}, dus dit plan draait op het minimum.',
        nonPositiveCycle: 'De verwachte waarde per poging is niet positief.',
        nonPositiveMonthly:
            'Het netto per maand inclusief credit is niet positief, ook al ligt het netto per cyclus boven nul, dus er worden geen plekken gevuld.',
        optimumDiffers:
            'Het optimum vraagt {optimum} aan in plaats van de gedocumenteerde {documented}: daarmee gaat het funded account in {optimumBust} van alle gesimuleerde pogingen verloren, over {sizes} geprobeerde groottes, tegenover {documentedBust} van alle gesimuleerde pogingen bij de gedocumenteerde aanvraag.',
        optimumSame:
            'Het optimum vraagt dezelfde {amount} aan als de gedocumenteerde regel.',
        scaleGateNotMet:
            'Een grotere accountgrootte dan je bij deze firm hebt: nog niet klaar om op te schalen ({conditions} voorwaarden niet gehaald).',
        scaleThresholdsNotSet:
            'Een grotere accountgrootte dan je bij deze firm hebt: drempels voor de data niet ingesteld.',
    },
    objective: {
        automatic:
            'Automatisch gekozen: je beschikbare bankroll ligt onder de drempel voor je doel. Kies hier een ander doel om dit te wijzigen.',
        chosen: 'Door jou gekozen.',
        chosenOverAutomatic:
            'Door jou gekozen. Op basis van je bankroll zou automatisch {objective} worden gekozen.',
        needsBankroll:
            'Ruin first heeft een vastgelegde bankroll nodig om het verliesrisico van de batch te meten. Er zijn geen stortingen in je bankroll vastgelegd, dus deze rangschikking blijft op netto per maand.',
        notApplied:
            'Het doel {objective} hierboven bepaalt de volgorde niet zolang de tabel op netto per schermuur is gesorteerd, want die volgt het netto per maand; het doel beslist alleen bij gelijke stand.',
    },
    progress: {
        detail: 'Plannen komen in de rangschikking zodra hun berekening klaar is, dus rangen, de markeringen voor gevoeligheid voor het payoutbeleid en de te vullen plekken kunnen nog veranderen.',
        title: 'Voorlopige rangschikking: {computed} van {requested} berekeningen klaar.',
    },
    rankedTitle: 'Gerangschikt',
    rankingBasis: {
        'cycle-cash':
            'Gerangschikt op netto per cyclus (verwacht netto per poging), daarna op netto per maand inclusief credit; het maandcijfer zonder credit staat ernaast.',
        'monthly-net':
            'Gerangschikt op netto per maand inclusief credit, het cijfer waarop de opdrachtregel rangschikt; het cijfer zonder credit staat ernaast.',
        'ruin-first':
            'Gerangschikt op het verliesrisico van de batch, laagste eerst, met plannen zonder positief netto per cyclus achteraan, daarna op netto per maand inclusief credit; het cijfer zonder credit staat ernaast.',
        screenHour:
            'Gerangschikt op netto per schermuur, berekend uit het netto per maand inclusief credit; het cijfer zonder credit staat ernaast.',
    },
    rankOf: '{rank} van {total}',
    rowAssumptions: '{plan}: {sizing}; {labels}.',
    sizing: {
        'instrument-stop':
            'Sizing bepaald met het instrument en de stop van het beleid',
        unsized: 'Zonder position sizing, optimistisch',
    },
    sort: {
        hour: 'Gerangschikt op netto per schermuur (netto per maand maal accounts per sessie, gedeeld door handelsdagen maal sessie-uren per dag). Elk plan gebruikt dezelfde uren, dus deze volgorde is gelijk aan die op netto per maand. De gedocumenteerde en optimale rang blijven op netto per maand, en het doel beslist alleen bij gelijke stand.',
        needsHours:
            'Stel in je regelboek het aantal accounts per sessie en de sessie-uren per dag in om op dollars per schermuur te sorteren.',
        objective: 'Gerangschikt op het doel hierboven.',
    },
    title: 'Volgende plek',
    transferNotes:
        'Aannames over de overgang naar live en payout-triggers bij dit plan',
    wrongResult: 'de engine gaf een resultaat van het verkeerde soort',
};
