import { type propToolsSharedMessages } from '~/lib/i18n/messages/en/propTools/shared';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropToolsSharedMessages: Translated<
    typeof propToolsSharedMessages
> = {
    accountsPassedChart: {
        caption: '# accounts geslaagd',
        probability: 'Kans',
    },
    column: {
        accounts: 'Accounts',
        bust: 'Verloren %',
        cycleNet: 'Netto per cyclus',
        days: 'Dagen',
        daysP50: 'Dagen P50',
        evalPass: 'Eval geslaagd',
        firm: 'Firm',
        fundedSurvive: 'Funded overleefd',
        instrument: 'Instrument',
        monthlyNet: 'Netto per maand',
        monthlyNetScore: 'Score netto per maand',
        netPerScreenHour: '$/schermuur',
        noPayout: 'P(geen payout)',
        plan: 'Plan',
        roi: 'ROI',
        scenario: 'Scenario',
    },
    dayStop: {
        compact: {
            'after-k-losses': 'Stop na {losses}× verlies',
            'after-target': 'Stop bij $ {dollars}',
            'day-green': 'Stop als groen',
            'first-win': 'Stop bij winst',
            none: 'Alles nemen',
        },
        kind: {
            'after-k-losses': 'Stoppen na K verliezen',
            'after-target': 'Stoppen na doel in $',
            'day-green': 'Stoppen als de dag groen is',
            'first-win': 'Stoppen na de eerste winst',
            none: 'Geen dagstop',
        },
        label: 'Dagstopregel',
        losses: 'K verliezen',
        prose: {
            'after-k-losses':
                'stopt na {losses, plural, one {# verlies} other {# verliezen}}',
            'after-target': 'stopt bij {amount} winst',
            'day-green': 'stopt zodra de dag groen is',
            'first-win': 'stopt na de eerste winst',
            none: 'geen dagstop',
        },
        targetDollars: 'Doel in dollars',
    },
    discount: {
        activation: 'Korting op activatiekosten',
        eval: 'Korting op evalkosten',
        matchEval: 'Gelijk aan eval',
        monthlySubscription: 'Korting op maandabonnement',
        rebuyNote:
            'Het percentage geldt ook voor elke keer dat je na een mislukte poging opnieuw koopt. Een code waarbij herhaalaankopen meer kosten dan de eerste aankoop rekent die nieuwe pogingen dus te goedkoop (bijvoorbeeld elke nieuwe poging bij FundedNext RAPID, en nieuwe pogingen bij FNFLEX vanaf de 3e aankoop).',
        reset: 'Korting op resetkosten',
    },
    fees: {
        noActivation: 'geen activatiekosten',
        noEval: 'geen evalkosten',
        noMonthlySubscription: 'geen maandabonnement',
        noReset: 'geen resetkosten',
        rebuyOnly: 'geen reset, opnieuw kopen voor {fee}',
        retry: {
            rebuy: 'Tot {retries, plural, other {# keer}} opnieuw kopen voor {fee} per keer als een poging verloren gaat of de tijd om is; opnieuw kopen geeft een nieuw account.',
            reset: 'Tot {retries, plural, one {# reset} other {# resets}} voor {fee} per keer als een poging verloren gaat of de tijd om is.',
        },
    },
    fieldLabel: {
        fundedHorizonDays: 'Funded horizon (handelsdagen)',
        instrument: 'Instrument (voor de contractlimiet)',
        payoutRequestOverride: 'Grootte van de payout-aanvraag ($)',
        rebuyLagDays: 'Wachttijd bij opnieuw kopen (handelsdagen)',
        retainedCushionRequest: 'Cushion die blijft staan bij een payout ($)',
        stopPoints: 'Stopafstand (punten)',
    },
    firmPlan: {
        firm: 'Firm',
        plan: 'Plan en accountgrootte',
        terms: 'Doel {target} · drawdown {drawdown}',
    },
    firstPayoutGate: {
        balance: 'saldo minstens {amount}',
        perCycle: '{amount}/cyclus',
        profit: '{amount} winst',
    },
    linkNotice: {
        lab: 'De labscenario’s in deze link of dit opgeslagen scenario zijn geweigerd ({issue}), dus de getoonde scenario’s komen daar niet vandaan.',
        parameter:
            '{parameter, select, ds {De dagstopregel} dp {De eval-ladder} other {Het portfolio}} in deze link of dit opgeslagen scenario is geweigerd ({issue}), dus {parameter, select, ds {de getoonde dagstopregel} dp {de getoonde eval-ladder} other {het getoonde portfolio}} komt daar niet vandaan.',
    },
    missingReason: {
        accountLostChance:
            'Geen enkele simulatie kwam vanuit deze stand tot een payout, of een nieuwere payout vraagt eerst om een nieuwe snapshot.',
        atRiskShare:
            'De cushion van dit account is nul of lager, dus er is geen aandeel te geven.',
        attemptCost:
            'Er is nog geen poging afgelopen, dus er zijn geen kosten per poging.',
        attemptValue:
            'Hiervoor zijn een gemeten slagingspercentage, een beslist funded account en kosten per poging nodig.',
        averagePayout: 'Er is nog geen beslist funded account uitbetaald.',
        bankroll: 'Je bankroll is te klein voor een poging op dit plan.',
        baselineRun: 'Er is geen basissimulatie om mee te vergelijken.',
        batchInputs: 'Deze invoer geeft geen cijfer voor de batch.',
        budgetAttempt: 'Dit budget is te klein voor één poging.',
        bustSplit:
            'Je overtredingen of beslissingenlogboek konden niet worden geladen, dus verloren accounts zijn niet uitgesplitst.',
        contractCap: 'Hier geldt geen contractlimiet.',
        copySplit:
            'Deze verdeling kon niet worden geplaatst; de rij zegt waarom.',
        copySplitDays:
            'Geen enkele gesimuleerde poging slaagde, of deze verdeling kon niet worden geplaatst.',
        copySplitFee:
            'Deze verdeling heeft geen kosten, of kon niet worden geplaatst.',
        drawdownDuration:
            'Geen enkel gesimuleerd pad had een afgeronde drawdown om te meten.',
        edge: 'De strategie heeft geen edge boven break-even, dus geen enkel aantal trades toont die aan.',
        engine: 'De simulatie van dit plan gaf geen cijfer.',
        feeEquivalent:
            'De omrekening naar kosten vraagt kosten voor een nieuwe poging boven nul en een drawdown.',
        firmPayoutDate: 'Deze firm heeft nog niet uitbetaald.',
        firmSpend: 'Hier is niets uitgegeven, dus er is geen veelvoud.',
        fundedCost: 'Er is nog geen account funded.',
        fundedDecided: 'Er is nog geen funded account oud genoeg of gesloten.',
        fundedSurvival: 'Er is nog geen account funded.',
        growth: 'De maand ervoor heeft geen payouts om mee te vergelijken.',
        impliedAttempts:
            'Het plan heeft geen catalogusprijs voor de evaluatie om de uitgaven door te delen.',
        leverValue: 'Deze knop heeft geen eigen waarde.',
        liveFloor:
            'De ondergrens van dit live account is niet gemodelleerd, of een nieuwere payout heeft die verschoven.',
        liveRiskUnits:
            'Voor dit account is geen live risicobedrag gemodelleerd.',
        lossOutcome: 'Deze invoer geeft geen cijfer.',
        minimumBudget:
            'Voor deze uitkomsten en deze drempel is geen budget te geven.',
        minStop: 'Er geldt geen contractlimiet, dus elke stop past.',
        monthSpend:
            'In deze periode is niets uitgegeven, dus er is geen veelvoud.',
        nextSlotBatchLoss:
            'De bankroll is niet ingevuld of is te klein voor een poging op dit plan.',
        nextSlotNet: 'Dit plan is niet gesimuleerd; de reden staat erbij.',
        nextSlotOptimum:
            'Voor dit plan is geen optimale payoutgrootte gevonden.',
        nextSlotScreenHour: 'Voor dit plan is geen schermtijd bekend.',
        noCostRoi:
            'Er is niets uitgegeven, dus een rendement op kosten is niet te berekenen.',
        noEvalPhase: 'Direct funded plan: er is geen evalfase.',
        noFundedAccount:
            'Geen enkel gesimuleerd account bereikte de funded fase.',
        noPass: 'Geen enkele gesimuleerde poging slaagde voor de evaluatie.',
        noPassDays:
            'Geen enkele gesimuleerde poging slaagde voor de evaluatie, of het plan heeft geen evaluatie.',
        noPayout: 'Geen enkel gesimuleerd account kwam tot een payout.',
        noScreenHour:
            'Het netto per maand is geen eindig getal, dus er is geen bedrag per schermuur.',
        noTrade: 'Er is geen enkele gesimuleerde trade genomen.',
        payoutMean: 'Er zit geen payout in deze groep.',
        planCap: 'De firm deelt geen limiet tussen plannen.',
        planUnresolved: 'Het opgeslagen plan is niet meer te vinden.',
        pricedAttempt: 'De poging kost niets, dus er is geen verhouding.',
        projection: 'De projectie gaf geen cijfer voor deze rij.',
        ranked: 'Dit plan staat niet in de rangschikking.',
        rebuyLag: 'Op dit plan is nog geen vervanging gemeten.',
        riskPerPass:
            'Een direct funded plan heeft geen evaluatie, of geen enkele trade slaagt ervoor.',
        roundEnded:
            'Er is nog geen account van deze ronde met uitgaven afgelopen.',
        sampleRange:
            'Er zijn te weinig gesimuleerde accounts voor een bandbreedte.',
        sessionsToFunded:
            'Er is nog geen account met bekende datums geslaagd voor de evaluatie.',
        simulatedFinite: 'Geen enkele simulatie geeft een eindig cijfer.',
        sizedLeftover:
            'De positie zit op de contractlimiet, dus er blijft niets over om te verdelen.',
        sizedStop:
            'Er is geen stopafstand die bij deze positiegrootte precies dit bedrag riskeert.',
        target: 'Je hebt in je regelboek geen maandelijks payoutdoel of veelvoud ingesteld.',
        whatIf: 'In dit voorbeeld wordt niets uitgegeven, dus er is geen veelvoud.',
        withdrawableShare: 'Bij geen enkele firm is iets op te nemen.',
        workspaceAlerts: 'De meldingen zijn nog niet berekend.',
    },
    noDataTitle: 'Nog geen gegevens',
    notEnforced: 'Niet toegepast',
    notSimulated: 'Niet gesimuleerd, {label}: {issue}',
    openInSimulator: 'Openen in de simulator',
    placedFundedRisk: {
        capped: 'Funded risico in hele contracten: {contracts} {symbol} bij een stop van {stop} punten, {risk} per trade, beperkt door {limit}.',
        placed: 'Funded risico in hele contracten: {contracts} {symbol} bij een stop van {stop} punten, {risk} per trade.',
    },
    planStats: {
        consistency: 'Consistency',
        consistencyEval: 'Eval {label}',
        consistencyFunded: 'Funded {label}',
        dailyLoss: 'Daily loss',
        dailyLossHard: '{limit} (hard, beëindigt het account)',
        drawdown: 'Drawdown',
        label: 'Planregels',
        minDays: 'Min. dagen',
        payout: 'Payout',
        ptdd: 'PT:DD',
        ptddValue: '{ratio} ({bench})',
    },
    pointValue: '{symbol} ({value}/pt)',
    ptddBench: {
        demanding: 'veeleisend',
        easy: 'makkelijk',
        hard: 'zwaar',
        typical: 'gebruikelijk',
    },
    ptddScale:
        '{hard} boven {hardFloor}, {demanding} boven {demandingFloor}, {typical} boven {typicalFloor}, anders {easy}',
    riskDisplay: {
        accountDollars: 'Accountdollars',
        evAtStake: 'EV op het spel',
        evUnavailable:
            'Omgerekend naar kosten (EV op het spel niet beschikbaar)',
        feeEquivalent: 'Omgerekend naar kosten',
    },
    rungSizing: {
        label: {
            capToCushion: 'Beperken tot cushion',
            skipIfUnaffordable: 'Trade overslaan',
        },
        nonDefault: '{label}, eval en funded',
        outcome: {
            capToCushion:
                'een rung die groter is dan de ruimte tot de drawdown-ondergrens of de daily loss limit wordt teruggebracht tot die ruimte en toch geplaatst.',
            skipIfUnaffordable:
                'een rung die groter is dan de ruimte tot de drawdown-ondergrens of de daily loss limit wordt niet geplaatst: de trade wordt overgeslagen en de dag stopt.',
        },
        title: 'Rung groter dan de ruimte',
    },
    shareLink: {
        copied: 'Gekopieerd',
        failed: 'Kopiëren mislukt',
        share: 'Link delen',
    },
};
