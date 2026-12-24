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
