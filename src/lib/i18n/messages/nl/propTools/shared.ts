import { type propToolsSharedMessages } from '~/lib/i18n/messages/en/propTools/shared';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropToolsSharedMessages: Translated<
    typeof propToolsSharedMessages
> = {
    accountsPassedChart: {
        probability: 'Kans',
    },
    column: {
        accounts: 'Accounts',
        bust: 'Kans eval te verliezen',
        cost: 'Kosten',
        cycleNet: 'Netto per cyclus',
        days: 'Dagen (midden)',
        evalPass: 'Kans eval halen',
        firm: 'Firm',
        fundedSurvive: 'Kans funded blijven',
        instrument: 'Instrument',
        monthlyNet: 'Netto per maand',
        netPerScreenHour: 'Netto per schermuur',
        noEval: 'Geen eval',
        noPayout: 'Kans op geen payout',
        plan: 'Plan',
        roi: 'Rendement',
        scenario: 'Scenario',
    },
    dayStop: {
        compact: {
            'after-k-losses':
                '{losses, plural, one {Na # verlies} other {Na # verliezen}}',
            'after-target': 'Bij $ {dollars} winst',
        },
        kind: {
            'after-k-losses': 'Na een aantal verliezen',
            'after-target': 'Bij een winst in $',
            'day-green': 'Als de dag winst heeft',
            'first-win': 'Na de eerste winst',
            none: 'Geen dagstop',
        },
        label: 'Stoppen voor de dag',
        losses: 'Aantal verliezen',
        prose: {
            'after-k-losses':
                'stopt na {losses, plural, one {# verlies} other {# verliezen}}',
            'after-target': 'stopt bij {amount} winst',
            'day-green': 'stopt zodra de dag winst heeft',
            'first-win': 'stopt na de eerste winst',
            none: 'geen dagstop',
        },
        targetDollars: 'Winst om te stoppen ($)',
    },
    discount: {
        activation: 'Korting op activatiekosten',
        eval: 'Korting op evalkosten',
        matchEval: 'Gelijk aan eval',
        monthlySubscription: 'Korting op maandabonnement',
        rebuyNote:
            'Deze korting telt ook voor elke nieuwe koop. Werkt de code maar één keer, dan kost een nieuwe koop in het echt meer.',
        reset: 'Korting op resetkosten',
    },
    fees: {
        noActivation: 'Geen activatiekosten',
        noEval: 'Geen evalkosten',
        noMonthlySubscription: 'Geen maandkosten',
        noReset: 'Geen resetkosten',
        rebuyOnly: 'Geen reset, een nieuw account kost {fee}',
        retry: {
            rebuy: 'Tot {retries, plural, one {# nieuw account} other {# nieuwe accounts}} voor {fee} per keer als een poging verloren gaat of de tijd om is.',
            reset: 'Tot {retries, plural, one {# reset} other {# resets}} voor {fee} per keer als een poging verloren gaat of de tijd om is.',
        },
    },
    fieldLabel: {
        fundedHorizonDays: 'Funded handelsdagen',
        instrument: 'Instrument',
        payoutRequestOverride: 'Bedrag per payout ($)',
        rebuyLagDays: 'Nieuwe koop na (dagen)',
        retainedCushionRequest: 'Buffer die je houdt bij een payout ($)',
        stopPoints: 'Stop (punten)',
    },
    firmPlan: {
        firm: 'Firm',
        plan: 'Plan en accountgrootte',
        terms: 'Winstdoel {target} · drawdown {drawdown}',
        termsNoEval: 'Geen eval · drawdown {drawdown}',
    },
    firstPayoutGate: {
        balance: 'Saldo van minstens {amount}',
        newProfit: 'Nieuwe winst in elke cyclus',
        noMinDays: 'Geen minimum aantal dagen',
        perCycle: '{amount} per cyclus',
        profit: '{amount} winst',
    },
    foldedSection: {
        hide: 'Verbergen',
        hideNamed: '{title} verbergen',
        show: 'Tonen',
        showNamed: '{title} tonen',
    },
    linkNotice: {
        lab: 'De scenario’s in deze link konden niet worden gebruikt ({issue}). Je ziet je eigen scenario’s.',
        parameter:
            '{parameter, select, ds {De dagstopregel} dp {De evalladder} other {Het portfolio}} in deze link of dit opgeslagen scenario is geweigerd ({issue}), dus {parameter, select, ds {de getoonde dagstopregel} dp {de getoonde evalladder} other {het getoonde portfolio}} komt daar niet vandaan.',
        unread: 'Een deel van deze link is niet te lezen: {fields}. Daar staan nu de standaardwaarden.',
    },
    missingReason: {
        accountLostChance:
            'Geen enkele simulatie kwam vanaf hier tot een payout, of je moet eerst een nieuwer saldo toevoegen.',
        atRiskShare: 'Dit account heeft geen buffer meer.',
        attemptCost: 'Er is nog geen poging beëindigd.',
        attemptResult: 'Er is nog geen poging gehaald of verloren.',
        attemptValue:
            'Hiervoor zijn een beëindigde eval, een beëindigd funded account en de kosten nodig.',
        averagePayout: 'Er is nog geen funded account uitbetaald.',
        bankroll: 'Je bankroll is te klein voor een poging op dit plan.',
        baselineRun: 'Er is niets om mee te vergelijken.',
        batchInputs: 'Deze invoer geeft geen resultaat.',
        budgetAttempt: 'Dit budget is te klein voor één poging.',
        bustSplit:
            'Je overtredingen of beslissingen konden niet worden geladen.',
        contractCap: 'Hier geldt geen contractlimiet.',
        copySplit: 'Niet mogelijk; de rij zegt waarom.',
        copySplitDays: 'Geen enkele gesimuleerde poging haalde de eval.',
        copySplitFee: 'Hier zijn geen kosten.',
        drawdownDuration: 'Er was geen afgeronde drawdown om te meten.',
        edge: 'Je wint niet genoeg om boven break-even te komen.',
        engine: 'De simulatie van dit plan gaf geen resultaat.',
        feeEquivalent:
            'Hiervoor zijn kosten voor een nieuwe poging en een drawdown nodig.',
        firmPayoutDate: 'Deze firm heeft nog niet uitbetaald.',
        firmSpend: 'Hier is niets uitgegeven.',
        fundedCost: 'Er is nog geen account funded.',
        fundedDecided: 'Er is nog geen funded account beëindigd of oud genoeg.',
        fundedSurvival: 'Er is nog geen account funded.',
        growth: 'De maand ervoor heeft geen payouts om mee te vergelijken.',
        impliedAttempts: 'Er is geen prijs voor de evaluatie bekend.',
        leverValue: 'Hier valt niets in te vullen.',
        liveFloor: 'Niet berekend voor dit live account.',
        liveRiskUnits: 'Niet berekend voor live accounts.',
        lossOutcome: 'Deze invoer geeft geen resultaat.',
        minimumBudget: 'Voor deze cijfers is geen budget genoeg.',
        minStop: 'Er geldt geen contractlimiet, dus elke stop past.',
        monthSpend: 'In deze periode is niets uitgegeven.',
        nextSlotBatchLoss:
            'Vul je bankroll in, of die is te klein voor dit plan.',
        nextSlotNet: 'Niet berekend; de reden staat erbij.',
        nextSlotOptimum: 'Voor dit plan is geen beste payoutgrootte gevonden.',
        nextSlotScreenHour: 'Voor dit plan is geen schermtijd bekend.',
        noCostRoi: 'Er is niets uitgegeven.',
        noEvalPhase: 'Dit plan heeft geen eval.',
        noFundedAccount: 'Geen enkel gesimuleerd account werd funded.',
        noPass: 'Geen enkele gesimuleerde poging haalde de eval.',
        noPassDays:
            'Geen enkele gesimuleerde poging haalde de eval, of het plan heeft geen eval.',
        noPayout: 'Geen enkel gesimuleerd account kreeg een payout.',
        noScreenHour: 'Er is geen netto per maand om te verdelen.',
        noTrade: 'Er is geen enkele gesimuleerde trade genomen.',
        payoutMean: 'Er zit geen payout in deze groep.',
        planCap: 'De firm deelt geen limiet tussen plannen.',
        planUnresolved: 'Dit plan bestaat hier niet meer.',
        pricedAttempt: 'De poging kost niets.',
        projection: 'Voor deze rij is er geen resultaat.',
        ranked: 'Dit plan staat niet in de lijst.',
        rebuyLag: 'Je hebt op dit plan nog geen account vervangen.',
        riskPerPass:
            'Dit plan heeft geen eval, of geen enkele trade haalt die.',
        roundEnded: 'Er is nog geen account van deze ronde beëindigd.',
        sampleRange: 'Er zijn te weinig gesimuleerde accounts.',
        sessionsToFunded:
            'Er is nog geen account met bekende datums dat de eval haalde.',
        simulatedFinite: 'Geen enkele simulatie geeft een resultaat.',
        sizedLeftover: 'De positie zit op de contractlimiet.',
        sizedStop:
            'Geen enkele stop geeft precies dit risico bij deze positie.',
        target: 'In je regelboek staat geen payoutdoel per maand.',
        whatIf: 'In dit voorbeeld wordt niets uitgegeven.',
        withdrawableShare: 'Bij geen enkele firm is iets op te nemen.',
        workspaceAlerts: 'De meldingen zijn nog niet berekend.',
    },
    noDataTitle: 'Nog geen gegevens',
    notEnforced: 'Geen',
    notSimulated: 'Niet berekend, {label}: {issue}',
    openInSimulator: 'Openen in simulator',
    placedFundedRisk: {
        capped: 'Funded trade: {contracts} {symbol} met een stop van {stop} punten is {risk} per trade, binnen {limit}.',
        placed: 'Funded trade: {contracts} {symbol} met een stop van {stop} punten is {risk} per trade.',
    },
    planStats: {
        consistency: 'Consistentieregel',
        consistencyEval: 'Eval {label}',
        consistencyFunded: 'Funded {label}',
        dailyLoss: 'Dagverlies',
        dailyLossHard: '{limit} (beëindigt het account)',
        drawdown: 'Drawdown',
        evalTime: 'Tijd voor de eval',
        label: 'Planregels',
        minDays: 'Minimum aantal dagen',
        payout: 'Jouw deel van payouts',
        payoutRange: '{first} tot {last}',
        ptdd: 'Winstdoel/drawdown',
        ptddValue: '{ratio} ({bench})',
    },
    pointValue: '{symbol} ({value} per punt)',
    ptddBench: {
        demanding: 'Veeleisend',
        easy: 'Makkelijk',
        hard: 'Zwaar',
        typical: 'Normaal',
    },
    ptddScale:
        '{hard} boven {hardFloor}, {demanding} boven {demandingFloor}, {typical} boven {typicalFloor}, anders {easy}',
    riskDisplay: {
        accountDollars: 'Dollars',
        evAtStake: 'Verwachte waarde op het spel',
        evUnavailable:
            'Kosten van een nieuwe poging (verwachte waarde niet beschikbaar)',
        feeEquivalent: 'In kosten van een nieuwe poging',
    },
    rungSizing: {
        label: {
            capToCushion: 'Verkleinen',
            skipIfUnaffordable: 'Trade overslaan',
        },
        nonDefault: '{label}, eval en funded',
        outcome: {
            capToCushion:
                'een risico dat groter is dan wat je nog mag verliezen, wordt kleiner gemaakt.',
            skipIfUnaffordable:
                'een risico dat groter is dan wat je nog mag verliezen, wordt overgeslagen en de dag stopt.',
        },
        title: 'Als het volgende risico te groot is',
    },
    shareLink: {
        copied: 'Gekopieerd',
        failed: 'Kopiëren mislukt',
        share: 'Link delen',
    },
};
