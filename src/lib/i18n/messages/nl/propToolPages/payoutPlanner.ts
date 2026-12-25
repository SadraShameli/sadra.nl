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
        'nothing-withdrawable': 'je kunt nog niets opnemen',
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
        count: '{gate}: nog {countText}{count, plural, one {} other {}}',
        days: '{gate}: nog {countText} {count, plural, one {dag} other {dagen}}',
        dollars: '{gate}: nog {amount} nodig',
        dollarsSpread:
            '{gate}: nog {amount} nodig, hoogstens {largest} op één dag',
    },
    wait: {
        calendarDays:
            'Wacht {countText} {count, plural, one {kalenderdag} other {kalenderdagen}}',
        never: 'Deze payout is niet meer mogelijk',
        noClosedForm: 'Je hebt meer winst of tijd nodig',
        profit: 'Je hebt nog {amount} winst nodig',
        profitSpread:
            'Je hebt nog {amount} winst nodig, hoogstens {largest} op één dag',
        qualifyingDays:
            'Je hebt nog {countText} {count, plural, one {payoutdag} other {payoutdagen}} nodig',
        someProfit: 'Je hebt nog winst nodig',
    },
    wouldTriggerLive: 'deze payout zou het account live zetten ({trigger})',
};

export const dutchPayoutPlannerMessages: Translated<
    typeof payoutPlannerMessages
> = {
    assumptions: {
        effect: {
            conservative: 'Hierdoor lijkt het resultaat iets slechter.',
            optimistic: 'Hierdoor lijkt het resultaat iets beter.',
        },
        lead: 'Risico {risk}, take profit {takeProfit}, winstpercentage {winrate}, opbrengst/risico {ratio}, tot {trades, select, 1 {1 trade} other {{trades} trades}} per dag, buffer {cushion}, {trials} simulaties van {horizon} dagen.',
        sourceOwn:
            'Deze waarden komen uit <link>je regelboek</link>, niet uit de invoer van de andere tools.',
        sourceStandard:
            'Deze waarden zijn de standaardregels, niet de invoer van de andere tools. Log in om je eigen regelboek te gebruiken.',
        title: 'Wat wordt gebruikt',
    },
    fixField:
        '{count, plural, one {Verbeter het gemarkeerde veld om het resultaat te zien.} other {Verbeter de # gemarkeerde velden om het resultaat te zien.}}',
    implausible: {
        'balance-far-above-account-size':
            '{field} ligt ver boven de {size} waarmee dit plan begint. Controleer beide.',
        'balance-looks-nominal':
            '{field} lijkt het volledige saldo. Controleer het bedrag.',
        'balance-looks-zero-based':
            '{field} ligt onder de drawdownlimiet. Vul het volledige saldo in: {size} plus je winst.',
        'cushion-above-drawdown':
            '{field} laat meer ruimte dan de drawdown van dit plan toestaat. Controleer het saldo en het hoogste saldo.',
        'floor-at-or-above-balance':
            '{field} ligt niet onder het saldo, dus dit account zou verloren zijn. Controleer beide.',
        'floor-below-starting-floor':
            '{field} ligt lager dan waar dit plan begint. Controleer het bedrag.',
        'funded-resets-above-allowed': '{field} is meer dan dit plan toestaat.',
        'highest-eod-below-balance': '{field} kan niet onder het saldo liggen.',
        'highest-intraday-below-close':
            '{field} kan niet onder het saldo liggen.',
        'live-start-outside-documented':
            '{field} past niet bij de liveregels van dit plan.',
    },
    implausibleField:
        '{field, select, balance {Het saldo} balanceAtLastPayout {Het saldo na de laatste payout} floorAtLastPayout {De drawdownlimiet na de laatste payout} highestEodBalance {Het hoogste saldo} highestIntradayBalance {Het hoogste saldo} dashboardFloor {De drawdownlimiet} fundedResetsUsed {Het aantal resets} other {Deze waarde}}',
    input: {
        balance: 'Saldo ($)',
        balanceAtLastPayout: 'Saldo na de laatste payout ($)',
        balanceAtLastPayoutInfo:
            'Dit plan telt de winst die je sindsdien hebt gemaakt.',
        cycleBestDay: 'Beste dag sinds de laatste payout ($)',
        cycleBestDayInfo:
            'Dit plan begrenst hoeveel van de winst uit één dag mag komen.',
        dateInFuture: 'Deze datum ligt in de toekomst.',
        dateInvalid: 'Deze datum bestaat niet.',
        firstFundedTradeOn: 'Datum van de eerste funded trade',
        floor: 'Drawdownlimiet na de laatste payout ($)',
        lastPayoutOn: 'Datum van de laatste payout',
        more: 'Meer over dit account',
        payoutsTaken: 'Payouts tot nu toe',
        peak: 'Hoogste saldo ($)',
        peakBelowBalance: 'Vul minstens je saldo van {balance} in.',
        peakInfo:
            'De drawdownlimiet volgt dit saldo. Leeg betekent dat je saldo het hoogste is.',
        qualifyingDays: 'Payoutdagen tot nu toe',
        qualifyingDaysInfo:
            'Dagen sinds de laatste payout met genoeg winst om mee te tellen voor de volgende.',
        requestSize: 'Bedrag dat je wilt ($)',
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
        inDays: '{days, select, 1 {1 dag} other {{days} dagen}}',
        liveTitle: 'Payouts kunnen dit account live zetten',
        lostBeforePayout: 'Kans om het account eerst te verliezen',
        marginInfo: 'Het getal na ± is de marge van de simulatie.',
        met: 'Klaar',
        notApplicable: 'Niet van toepassing',
        open: 'Open',
        pastPayoutsNotCounted:
            'Payouts die je al hebt gehad, tellen hier niet mee, dus je kunt eerder live gaan dan hier staat.',
        title: 'Je volgende payout',
    },
    peakAssumed:
        'Je huidige saldo telt als het hoogste saldo, omdat je er geen hebt ingevuld.',
    readiness: {
        belowCushionRule:
            'Dit ligt onder {minimum}. {owner, select, user {Je regelboek staat} other {De standaardregels staan}} het toe.',
        cushionKept: 'Buffer die blijft staan: {amount} ({basis})',
        firmMinimum:
            'Het minimum van de firm is {minimum}, meer dan de {requested} die je vraagt',
        liveTriggersNotChecked:
            'Deze pagina kent je eerdere payouts niet, dus controleer zelf of deze payout het account live zet.',
        lowered:
            'Het plan betaalt deze keer hoogstens {paid} uit, minder dan de {requested} die je wilt.',
        maximum: 'Hoogst mogelijk',
        maximumInfo:
            'Dit is een grens, geen advies. Als je alles opneemt, is de kans groter dat je het account verliest.',
        netAfterSplit: 'Je ontvangt',
        notReady:
            'Nog niet: {count, plural, one {# open punt} other {# open punten}}',
        payoutRequest: 'Payout',
        ready: 'Je kunt een payout aanvragen.',
        simStayCeiling:
            'De firm zet een account live zodra je in totaal {limit} hebt ontvangen ({source}, {date}). Payouts die je al hebt gehad, tellen hier niet mee.',
        title: 'Kun je een payout aanvragen?',
        unreadable: 'Deze cijfers passen niet bij elkaar: {reason}',
    },
    rulebookFailed:
        'Je regelboek kon niet worden geladen, dus er worden geen payoutcijfers getoond.',
    stake: {
        continueNow: 'Doorhandelen',
        difference: 'Verschil: {amount}, {verdict}',
        info: 'Wat je vanaf hier naar verwachting verdient, payouts meegeteld. Latere payouts volgen het standaardbedrag. Het getal na ± is de marge van de simulatie.',
        noise: {
            'beyond-noise': 'groot genoeg om te tellen',
            unknown: 'marge onbekend',
            'within-noise': 'te klein om te zeggen wat beter is',
        },
        notModeled: {
            'live-not-modeled': 'Niet berekend voor live accounts.',
        },
        requestNow: 'Nu {amount} aanvragen',
        title: 'Nu aanvragen of doorhandelen',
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
        basis: 'Berekend voor een nieuw account met {owner, select, user {je regelboek} other {de standaardregels}}, niet met het saldo hierboven.',
        bustProbability: 'Account verloren',
        caption:
            'Netto per maand en kans om het account te verliezen per payoutbedrag',
        covers: 'Ook {sizes}',
        creditFree: 'Netto zonder open payouts',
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
            '{size} geeft het hoogste netto, maar verliest het account ook vaker dan {owner, select, user {je eigen} other {de standaard}} {own}.',
        lowerBust:
            '{size} geeft een hoger netto dan {owner, select, user {je eigen} other {de standaard}} {own} en verliest het account minder vaak.',
        offGrid:
            '{owner, select, user {Je eigen} other {De standaard}} payout van {size} staat niet in deze tabel.',
        optimum:
            '{size} geeft een hoger netto dan {owner, select, user {je eigen} other {de standaard}} {own}. De kans om het account te verliezen is ongeveer gelijk.',
        optimumIsDocumented:
            '{owner, select, user {Je eigen payoutbedrag} other {Het standaard payoutbedrag}} geeft het hoogste netto.',
        outsideSafeBand: 'Jouw bedrag van {size} laat weinig buffer over',
        ranking:
            'Netto per maand telt ook de winst die nog in het account staat; uitbetaald telt alleen payouts. Het getal na ± is de marge van de simulatie. Dit is een berekening, geen advies.',
        requestSize: 'Bedrag per payout',
        riskiest:
            'In deze simulatie verliest {size} het account vaker dan {safeSize}: {share} tegen {safeShare}.',
        sameAs: 'Zelfde als {size}: het plan betaalt niet meer uit.',
        sentLive: 'Gaan live',
        tag: {
            documented:
                '{owner, select, user {Jouw regel} other {Standaardregel}}',
            optimum: 'Hoogste netto',
        },
        title: 'Payoutbedragen vergeleken',
        triggerRanking:
            'Het bedrag bepaalt hoe snel de firm een account live zet.',
        withinNoise:
            '{size} geeft het hoogste netto, maar {owner, select, user {je eigen} other {de standaard}} {own} is ongeveer even goed.',
        yourSizeEffective:
            'Jouw bedrag van {size} wordt uitbetaald als {effective}.',
    },
};
