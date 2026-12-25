import {
    type bankrollMessages,
    type numberRuleMessages,
} from '~/lib/i18n/messages/en/propToolPages/bankroll';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchNumberRuleMessages: Translated<typeof numberRuleMessages> = {
    any: 'Vul een getal van {min} tot en met {max} in.',
    example: 'Bijv. {value}',
    list: 'Vul getallen van {min} tot en met {max} in, met puntkomma’s ertussen.',
    tooMany: 'Vul hoogstens {max} waarden in.',
    whole: 'Vul een heel getal van {min} tot en met {max} in.',
    wholeList:
        'Vul hele getallen van {min} tot en met {max} in, met puntkomma’s ertussen.',
};

export const dutchBankrollMessages: Translated<typeof bankrollMessages> = {
    batch: {
        compoundDistribution: 'De kans op verlies komt uit de simulatie.',
        empty: 'Vul een aantal pogingen in om het resultaat te zien.',
        fundedValueRatio: 'Payouts zodra je funded bent, per $\u{A0}1 kosten',
        fundedValueRatioInfo:
            'Wat een funded account uitbetaalt per $\u{A0}1 kosten van een poging.',
        info: 'Wat een vast aantal pogingen oplevert en de kans dat ze samen geld verliezen.',
        lossProbability: 'Kans op verlies',
        meanNet: 'Verwacht netto',
        title: 'Een vast aantal pogingen',
    },
    curve: {
        attempts: 'Pogingen',
        belowAttempt: 'Te laag voor één poging ({cost}).',
        budget: 'Budget',
        empty: 'Vul budgetten in om te zien wat elk budget oplevert.',
        expectedNet: 'Verwacht netto',
        expectedPayouts: 'Payouts',
        expectedSpend: 'Uitgaven',
        info: 'Hoeveel pogingen je met elk budget koopt en wat ze opleveren.',
        lossProbability: 'Kans op verlies',
        netP10: 'Slecht scenario',
        netP90: 'Goed scenario',
        notPriced: 'Dit budget is niet berekend.',
        table: 'Uitgaven en payouts per budget',
        title: 'Wat elk budget oplevert',
    },
    cycle: {
        description: '× {multiple} per {days} handelsdagen',
        heading: 'Vergelijken met je eigen groei',
    },
    evalLadder:
        'Je evalladder bepaalt het risico in de eval, dus een ander risico of aantal trades verandert alleen de funded fase.',
    field: {
        bankroll: {
            info: 'Elke kaart op deze pagina gebruikt dit bedrag. De knop vult in wat je prop-accounts beschikbaar hebben.',
            label: 'Bankroll ($)',
        },
        'batch-attempts': {
            info: 'Hoeveel pogingen je wilt kopen.',
            label: 'Pogingen',
        },
        capacity: {
            info: 'Het hoogste aantal accounts tegelijk, evals meegerekend. Leeg betekent wat het plan toestaat.',
            label: 'Accounts tegelijk',
        },
        'curve-budgets': {
            info: 'Tot 10 bedragen om te vergelijken.',
            label: 'Budgetten ($)',
        },
        'cycle-days-a': {
            info: 'Hoelang je eigen groei duurt met je huidige risico.',
            label: 'Cyclus (handelsdagen)',
        },
        'cycle-days-b': {
            info: 'Hoelang je eigen groei duurt met risico B.',
            label: 'Cyclus met risico B (handelsdagen)',
        },
        'cycle-multiple-a': {
            info: 'Hoeveel je bankroll volgens jou in één cyclus groeit. 2 betekent dat hij verdubbelt.',
            label: 'Groei per cyclus (×)',
        },
        'cycle-multiple-b': {
            info: 'Hoeveel je bankroll volgens jou in één cyclus groeit met risico B.',
            label: 'Groei met risico B (×)',
        },
        horizon: {
            info: 'Hoe ver je vooruitkijkt.',
            label: 'Vooruitkijken (handelsdagen)',
        },
        'levers-request-sizes': {
            info: 'Tot 10 bedragen om te proberen.',
            label: 'Payoutbedragen om te proberen ($)',
        },
        'levers-risks': {
            info: 'Tot 10 bedragen om te proberen.',
            label: 'Risico’s per trade om te proberen ($)',
        },
        'levers-trades-per-day': {
            info: 'Tot 10 aantallen om te proberen.',
            label: 'Trades per dag om te proberen',
        },
        'loss-threshold': {
            info: 'De hoogste kans op verlies die je accepteert. Die bepaalt welke bankroll je nodig hebt.',
            label: 'Geaccepteerde verlieskans (%)',
        },
        'monthly-budget': {
            info: 'Het meeste dat je in één maand van 21 handelsdagen aan nieuwe pogingen uitgeeft. Een nieuwe maand begint op de laatste dag van een maand in de tabel, dus die maand kan meer tonen.',
            label: 'Maandbudget ($)',
        },
        'payout-lag': {
            info: 'Handelsdagen tussen een payout en het geld op je rekening. Leeg betekent 0.',
            label: 'Wachttijd payout (handelsdagen)',
        },
        reinvest: {
            info: 'Het deel van elke payout dat je voor nieuwe pogingen gebruikt.',
            label: 'Payouts opnieuw ingezet (%)',
        },
        'risk-b': {
            info: 'Het risico per trade dat je met je huidige wilt vergelijken.',
            label: 'Risico B ($ per trade)',
        },
        'round-budget': {
            info: 'Het meeste dat je in de hele periode aan pogingen uitgeeft.',
            label: 'Totaal budget ($)',
        },
    },
    fixFields: 'Verbeter het gemarkeerde veld om het resultaat te zien.',
    growth: {
        finalBad: 'Aan het einde, slecht',
        finalGood: 'Aan het einde, goed',
        finalMiddle: 'Aan het einde, midden',
        measuredCycleDays: 'Dagen per cyclus',
        multiple: 'Groei van de bankroll',
        own: 'Met je eigen groei',
        ownCaption: '{cycle}, geen voorspelling',
    },
    levers: {
        changes: 'Bedragen en procentpunten tonen het verschil met nu.',
        deltaEvPerAttempt: 'Per poging',
        deltaMonthlyNet: 'Netto per maand',
        deltaPass: 'Kans eval halen',
        deltaPays: 'Kans op een payout',
        empty: 'Vul hierboven je bankroll in en minstens één lijst met waarden om te proberen.',
        info: 'Verander steeds één ding en zie wat het met je resultaten doet.',
        kind: {
            base: 'Zoals het nu is',
            'request-size': 'Bedrag per payout',
            risk: 'Risico per trade',
            'trades-per-day': 'Trades per dag',
        },
        label: {
            conflictsWithEvalSizing:
                'Rijen met een ander risico of aantal trades volgen {owner, select, user {je regels} other {de standaardregels}} voor evals niet.',
            requestUnchanged:
                'Rijen met een ander payoutbedrag veranderen {owner, select, user {je regelboek} other {de standaardregels}} niet.',
        },
        lever: 'Wat verandert',
        lossRisk: 'Kans op verlies',
        named: '{name}: {value}',
        sameAsNow: 'Zelfde als nu',
        title: 'Wat maakt het meeste verschil?',
    },
    projection: {
        bankrollP10: 'Slecht scenario',
        bankrollP50: 'Midden',
        bankrollP90: 'Goed scenario',
        cardsBought: 'Gekochte pogingen',
        empty: 'Vul je bankroll in en hoe ver je vooruitkijkt.',
        finalNetNegative: 'Kans op verlies na {days} handelsdagen',
        info: 'Wat er met je bankroll gebeurt als je payouts gebruikt om nieuwe pogingen te kopen.',
        month: 'Maand',
        monthDay: '{month} (dag {day})',
        monthEnds: 'Bankroll aan het eind van elke maand',
        monthEndTable: 'Bankroll per maand',
        pathRuin: 'Kans dat de bankroll opraakt',
        payoutsP50: 'Payouts',
        showTable: 'Tabel per maand',
        spendP50: 'Uitgaven',
        tableNote: 'Het midden per maand. Tik op een maand voor de rest.',
        title: 'Je bankroll maand voor maand',
    },
    rulebook: {
        notice: {
            'default-failed':
                'Je regelboek kon niet worden geladen, dus de standaardregels worden gebruikt.',
            'default-loading':
                'Je regelboek wordt geladen. Tot dan gelden de standaardregels.',
            'default-session-failed':
                'Niet te controleren of je bent ingelogd, dus de standaardregels worden gebruikt.',
            'default-session-pending':
                'Er wordt gecontroleerd of je bent ingelogd. Tot dan gelden de standaardregels.',
            'user-outdated':
                'Je regelboek kon niet worden vernieuwd, dus een eerdere versie wordt gebruikt.',
        },
        owner: {
            default: 'de standaardregels',
            inputs: 'je invoer',
            user: 'je regelboek',
        },
        payoutBasis:
            'Rekent met {payout} per payout, uit {owner}, en laat minstens {cushion} op het account staan.',
    },
    sameEv: {
        empty: 'Vul je bankroll en risico B in.',
        evPerAttempt: 'Verwacht per poging',
        info: 'Twee risico’s kunnen per poging evenveel opleveren, terwijl je bij één ervan veel vaker je bankroll verliest.',
        lossRisk: 'Kans op verlies met alle pogingen',
        noPayout: 'Kans op geen payout',
        title: 'Per poging: risico A en risico B',
    },
    setup: {
        attemptCost: 'Kosten per poging',
        attemptPays: 'Kans dat een poging uitbetaalt',
        attemptsAffordable: 'Pogingen die je kunt kopen',
        bankrollHint: 'Wat je aan pogingen kunt uitgeven.',
        batchNetNegative:
            'Kans op verlies na {attempts, select, 1 {1 poging} other {{attempts} pogingen}}',
        budgetShort:
            'Je hebt minstens {budget} ({attemptsText} {attempts, plural, one {poging} other {pogingen}}) nodig voor de kans op verlies die je accepteert',
        budgetWithAttempts:
            '{budget} ({attempts, select, 1 {1 poging} other {{attempts} pogingen}})',
        empty: 'Vul je bankroll in om te zien wat je ermee kunt.',
        horizonHint: '252 is één jaar.',
        ignoresPayoutSize: 'Kijkt niet naar de grootte van payouts.',
        info: 'Hoe groot de kans is dat je met deze bankroll geld verliest en hoeveel je nodig hebt om veiliger te zijn.',
        lossThresholdHint:
            'Leeg gebruikt {owner, select, user {je regelboek} other {de standaardregels}}.',
        maxAttempts:
            'Je invoer staat {attempts, select, 1 {1 poging} other {{attempts} pogingen}} toe, maar deze cijfers tellen één poging tegelijk.',
        minimumBudget: 'Bankroll die je nodig hebt',
        moreFields: 'Meer grenzen',
        noPayout:
            'Kans op geen payout in {attempts, select, 1 {1 poging} other {{attempts} pogingen}}',
        noPositiveEdge: 'Je verliest gemiddeld geld.',
        noPositiveEdgeDetail:
            'Geen enkele bankroll maakt dit veilig. Je bankroll en geaccepteerde verlieskans laten daarom alleen zien hoeveel pogingen je kunt kopen. Verander eerst je invoer.',
        perAttempt: 'Per poging',
        reinvestHint: 'Leeg betekent alles houden.',
        thresholdNotSet: 'Vul de verlieskans in die je accepteert.',
        title: 'Je bankroll',
        useAvailable: 'Gebruik {amount}',
        yourBudget: 'Je bankroll',
    },
    setupRealized: {
        attemptPays: 'Pogingen die uitbetaalden',
        batchNetNegative:
            'Kans op verlies na {attempts, select, 1 {1 poging} other {{attempts} pogingen}}',
        emptyLead:
            'Je eigen cijfers verschijnen zodra een poging is beëindigd.',
        emptyTitle: 'Nog geen beëindigde pogingen',
        failure: 'Je eigen cijfers konden niet worden geladen.',
        heading: 'Uit je eigen accounts',
        label: 'Eigen',
        minimumBudget: 'Bankroll die je nodig hebt',
        noPayout:
            'Kans op geen payout in {attempts, select, 1 {1 poging} other {{attempts} pogingen}}',
        noPositiveEdge:
            'Je beëindigde pogingen verloren gemiddeld geld, dus geen enkele bankroll maakt dit veilig.',
        sampleNote: '{note}.',
        sampleSize: '{count, select, 1 {1 poging} other {{count} pogingen}}',
        source: 'Op basis van {count} pogingen die eindigden of tijd hadden voor een payout; gekopieerde accounts tellen één keer.',
        tooFew: 'Je hebt {count, plural, one {# poging die eindigde of tijd had} other {# pogingen die eindigden of tijd hadden}} voor een payout. Vanaf {minimum} staan hier je eigen kans en bankroll.',
    },
    strategy: {
        heading: 'Risico {label}',
        headingWithRisk: 'Risico {label}: {risk} per trade',
    },
    tab: {
        attempts: 'Pogingen',
        compare: '2 risico’s',
        'look-ahead': 'Vooruit',
        'what-if': 'Wat als',
    },
    twoStrategies: {
        conflict:
            'Een ander risico dan nu volgt {owner, select, user {je regels} other {de standaardregels}} voor evals niet.',
        empty: 'Vul je bankroll, hoe ver je vooruitkijkt en risico B in.',
        info: 'Vergelijkt je huidige risico (A) met een ander risico (B). De rest blijft gelijk.',
        riskA: 'Risico A is {risk}, uit je invoer.',
        title: 'Je risico tegenover een ander',
    },
};
