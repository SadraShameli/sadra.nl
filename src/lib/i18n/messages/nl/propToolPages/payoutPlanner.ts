import {
    type payoutGateMessages,
    type payoutPlannerMessages,
} from '~/lib/i18n/messages/en/propToolPages/payoutPlanner';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPayoutGateMessages: Translated<typeof payoutGateMessages> = {
    blocked: {
        'account-concluded': 'het account heeft alles uitbetaald wat kan',
        'below-full-request': 'je kunt minder opnemen dan je vraagt',
        'below-min-payout-profit': 'de winst is nog te laag voor een payout',
        'below-min-request':
            'wat je kunt opnemen, ligt onder het minimum van het plan',
        'day-gate-not-met': 'je hebt meer dagen nodig voor de volgende payout',
        'early-withdrawal-below-floor':
            'een vroege opname zou het saldo op de drawdownlimiet brengen',
        'early-withdrawal-below-minimum':
            'een vroege opname zou onder het minimum liggen',
        'funded-consistency':
            'één dag heeft een te groot deel van de winst (consistentieregel)',
        'ladder-exhausted': 'alle payouts van dit plan zijn gebruikt',
        'ladder-step-unaffordable':
            'het plan staat dit bedrag bij deze payout niet toe',
        'lifetime-dollar-cap-reached':
            'het account heeft het maximale bedrag uitbetaald',
        'nothing-withdrawable': 'er is niets boven de buffer die je houdt',
    },
    cleared: {
        'account-concluded': 'het account kan nog uitbetalen',
        'below-full-request': 'je kunt opnemen wat je vraagt',
        'below-min-payout-profit': 'de winst is hoog genoeg',
        'below-min-request': 'het bedrag ligt boven het minimum van het plan',
        'day-gate-not-met': 'je hebt genoeg dagen',
        'early-withdrawal-below-floor':
            'het saldo blijft boven de drawdownlimiet',
        'early-withdrawal-below-minimum':
            'een vroege opname ligt boven het minimum',
        'funded-consistency': 'aan de consistentieregel is voldaan',
        'ladder-exhausted': 'er zijn nog payouts over',
        'ladder-step-unaffordable': 'het plan staat dit bedrag toe',
        'lifetime-dollar-cap-reached': 'het maximale bedrag is niet bereikt',
        'nothing-withdrawable': 'er is geld boven de buffer die je houdt',
    },
    step: {
        cleared: 'Klaar: {gate}',
        count: '{gate}: nog {countText}{count, plural, one {} other {}}',
        days: '{gate}: nog {countText} {count, plural, one {dag} other {dagen}}',
        dollars: '{gate}: nog {amount} nodig',
    },
    wait: {
        calendarDays:
            'Wacht {countText} {count, plural, one {kalenderdag} other {kalenderdagen}}',
        never: 'Deze payout is niet meer mogelijk',
        noClosedForm: 'Vraagt meer winst of tijd',
        profit: 'Vraagt nog {amount} winst',
        qualifyingDays:
            'Vraagt nog {countText} {count, plural, one {payoutdag} other {payoutdagen}}',
    },
    wouldTriggerLive: 'deze payout zou het account live zetten ({trigger})',
};

export const dutchPayoutPlannerMessages: Translated<
    typeof payoutPlannerMessages
> = {
    assumptions: {
        lead: 'Risico {risk}, take profit {takeProfit}, winstpercentage {winrate}, opbrengst/risico {ratio}, tot {trades, select, 1 {1 trade} other {{trades} trades}} per dag, buffer {cushion}, {trials} simulaties van {horizon} dagen (nummer {seed}).',
        title: 'Wat wordt gebruikt',
    },
    fixField: 'Verbeter het gemarkeerde veld om het resultaat te zien.',
    input: {
        balance: 'Saldo ($)',
        balanceAtLastPayout: 'Saldo na de laatste payout ($)',
        balanceAtLastPayoutInfo:
            'Dit plan telt de winst die je sindsdien hebt gemaakt.',
        balanceInvalid: 'Vul een saldo boven 0 in.',
        cycleBestDay: 'Beste dag sinds de laatste payout ($)',
        cycleBestDayInfo:
            'Dit plan begrenst hoeveel van de winst uit één dag mag komen.',
        cycleBestDayInvalid: 'Vul een bedrag van 0 of meer in.',
        firstFundedTradeOn: 'Datum van de eerste funded trade',
        floor: 'Drawdownlimiet na de laatste payout ($) (optioneel)',
        floorInvalid: 'Vul een bedrag boven 0 in, of laat het leeg.',
        lastPayoutOn: 'Datum van de laatste payout (optioneel)',
        lastPayoutOnNeeded: 'Datum van de laatste payout',
        payoutsTaken: 'Payouts tot nu toe',
        payoutsTakenInvalid: 'Vul een heel getal in.',
        peak: 'Hoogste saldo ($) (optioneel)',
        peakInvalid: 'Vul een bedrag boven 0 in, of laat het leeg.',
        qualifyingDays: 'Payoutdagen tot nu toe',
        qualifyingDaysInfo:
            'Dagen sinds de laatste payout met genoeg winst om mee te tellen voor de volgende.',
        qualifyingDaysInvalid: 'Vul een heel getal in.',
        requestSize: 'Bedrag dat je wilt ($)',
        requestSizeInvalid: 'Vul een bedrag boven 0 in.',
        title: 'Account',
    },
    missingInput: {
        'balance-at-last-payout':
            'Vul het saldo na de laatste payout in. Dit plan telt de winst sindsdien.',
        'cycle-best-day-profit':
            'Vul je beste dag sinds de laatste payout in. Dit plan begrenst de winst van één dag.',
        'first-funded-trade-on':
            'Vul de datum van de eerste funded trade in. Dit plan telt de dagen vanaf dan.',
        'last-payout-on':
            'Vul de datum van de laatste payout in. Dit plan telt de dagen vanaf dan.',
    },
    outlook: {
        daysToPayout: 'Dagen tot de volgende payout',
        daysToPayoutAmongPaying: 'Dagen tot de volgende payout {amongPaying}',
        inDays: '{days, select, 1 {1 dag} other {{days} dagen}}',
        inputFirst: 'Vul eerst het veld in dat hierboven wordt gevraagd.',
        lostBeforePayout: 'Kans om het account eerst te verliezen',
        notApplicable: 'Niet van toepassing',
        pastPayoutsNotCounted:
            'Payouts die je al hebt gehad, tellen hier niet mee, dus je kunt eerder live gaan dan hier staat.',
        snapshotFirst: 'Verbeter eerst je saldo hierboven.',
        title: 'Je volgende payout',
    },
    peakAssumed:
        'Je huidige saldo telt als het hoogste saldo, omdat je er geen hebt ingevuld.',
    readiness: {
        belowCushionRule:
            'Dit ligt onder {minimum}. Je regelboek staat het toe.',
        cushionKept: 'Buffer die blijft staan: {amount} ({basis})',
        firmMinimum:
            'Het minimum van de firm is {minimum}, meer dan de {requested} die je vraagt',
        liveTriggersNotChecked:
            'Deze pagina kent je eerdere payouts niet, dus controleer zelf of deze payout het account live zet.',
        maximum: 'Het meeste dat je kunt opnemen: {amount}',
        maximumInfo:
            'Dit is een grens, geen advies. Als je alles opneemt, is de kans groter dat je het account verliest.',
        maximumTitle: 'Het meeste dat je kunt opnemen',
        netAfterSplit: 'Wat je van {amount} ontvangt',
        payoutRequest: 'Payout',
        simStayCeiling:
            'De firm zet een account live zodra je in totaal {limit} hebt ontvangen ({source}, {date}). Payouts die je al hebt gehad, tellen hier niet mee.',
        title: 'Kun je een payout aanvragen?',
        unreadable: 'Deze cijfers passen niet bij elkaar: {reason}',
    },
    rulebookFailed:
        'Je regelboek kon niet worden geladen, dus er worden geen payoutcijfers getoond.',
    stake: {
        continueNow: 'Doorhandelen: {amount}',
        difference: 'Verschil: {amount}, {verdict}',
        noise: {
            'beyond-noise': 'groot genoeg om te tellen',
            unknown: 'marge onbekend',
            'within-noise': 'te klein om te zeggen wat beter is',
        },
        notModeled: {
            'live-not-modeled': 'Niet berekend voor live accounts.',
        },
        requestedNow: 'Je vraagt {requested} en ontvangt {received}',
        requestNow: 'Nu aanvragen: {amount}',
        title: 'Nu aanvragen of doorhandelen',
        titleWithCredit: 'Nu aanvragen of doorhandelen',
    },
    stored: {
        cumulativePayout: 'Ontvangen payouts',
        cushion: 'Buffer die je houdt',
        dailyLoss: 'Je eigen limiet voor dagverlies',
        dailyProfit: 'Je eigen limiet voor dagwinst',
        floor: 'Drawdownlimiet',
        highestEod: 'Hoogste saldo aan het einde van een dag',
        highestIntraday: 'Hoogste saldo tijdens een dag',
        info: 'Deze cijfers komen uit je opgeslagen account.',
        maxRisk: 'Je eigen limiet per trade',
        maxTrades: 'Je eigen limiet op trades per dag',
        remove: 'Mijn account niet gebruiken',
        snapshot: 'Saldo van',
        title: 'Uit je account',
    },
    sweep: {
        basis: 'Berekend voor een nieuw account met je regelboek, niet met het saldo hierboven.',
        bustProbability: 'Kans om het account te verliezen',
        caption:
            'Netto per maand en kans om het account te verliezen per payoutbedrag',
        covers: 'Ook {sizes}',
        creditFree: 'Uitbetaald per maand',
        creditInclusive: 'Netto per maand',
        creditSensitive:
            'Als je alleen telt wat is uitbetaald, komt een ander bedrag bovenaan.',
        firmMinimum:
            'Het minimum van de firm is {minimum}, meer dan {requested}',
        firmMinimumEntry:
            'Het minimum van de firm is {minimum}, meer dan jouw {requested}',
        hazardRanking:
            'Kleinere payouts betekenen meer payouts, en dus meer kansen om live te gaan.',
        higherBust:
            'Het bedrag met het hoogste netto verliest ook vaker het account dan je eigen regel.',
        midSize:
            'Payouts van {from} tot {to} laten weinig buffer over, dus veel accounts gaan verloren.',
        offGrid: 'Je eigen payout van {size} staat niet in deze tabel.',
        optimum:
            'Hoogste netto: {size} geeft {net} per maand en {bust} kans om het account te verliezen. Je eigen {documentedSize} geeft {documentedNet} en {documentedBust}.',
        optimumIsDocumented: 'Je eigen payoutbedrag geeft het hoogste netto.',
        outsideSafeBand: 'Weinig buffer over',
        ranking:
            'Gesorteerd op netto per maand. Dit is een berekening, geen advies.',
        requestSize: 'Bedrag per payout',
        sentLive: 'Gaan live',
        tag: {
            documented: 'Jouw regel',
            optimum: 'Hoogste netto',
        },
        title: 'Payoutbedragen vergeleken',
        triggerRanking:
            'Het bedrag bepaalt hoe snel de firm een account live zet.',
        withinNoise:
            'Het bedrag met het hoogste netto en je eigen bedrag zijn ongeveer even goed.',
        yourSize: 'Jouw bedrag: {size}',
        yourSizeEffective: 'Jouw bedrag: {size} (uitbetaald als {effective})',
    },
};
