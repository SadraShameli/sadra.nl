import { type accountDetailAdviceViewMessages } from '~/lib/i18n/messages/en/propAccountDetail/adviceView';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailAdviceViewMessages: Translated<
    typeof accountDetailAdviceViewMessages
> = {
    assumes: {
        flatRisk:
            'Niet de waarde bovenaan: hier neem je op elke trade hetzelfde risico, ook in de nieuwe eval nadat je het account verliest.',
        newAccount: 'Voor een nieuw account, niet voor dit account.',
        payoutAmount:
            'Niet de waarde bovenaan: hier vraag je een ander payoutbedrag aan.',
    },
    bestPayoutSize:
        'Beste payoutbedrag {size}{sensitivity, select, sensitive { (een ander bedrag is het beste als je alleen telt wat je ontvangt)} other {}}.',
    cap: {
        balanceShare:
            'Hoogstens {share} van de winst: {amount}{limits, select, yes { (dit houdt je tegen)} other {}}',
        remainingPayouts:
            'Nog {count, plural, one {{count, number} payout} other {{count, number} payouts}} over',
        request:
            'Hoogstens {amount} per payout{limits, select, yes { (dit houdt je tegen)} other {}}',
    },
    dp: {
        assumedPlacement:
            'Berekend met {instrument} en een stop van {stop} punten, niet met wat je hierboven hebt ingevuld.',
        eligible: 'Dit is voor het plan te berekenen.',
        hidden: '{count, plural, one {{count, number} berekening} other {{count, number} berekeningen}} met andere instellingen niet getoond.',
        intendedRisk: 'Trade {trade}: {risk}',
        noGateRun: '{reason}, dus er is niets te controleren',
        notEligible: 'Dit is voor het plan niet te berekenen.',
        notEligibleBecause: 'Dit is voor het plan niet te berekenen: {reason}',
        notStored: 'de controle is niet opgeslagen',
        notValidated:
            'Niet gecontroleerd: {reason}. Volg je eigen regels, niet deze cijfers.',
        placedRisk: 'Trade {trade}: {risk}, in hele contracten {placed}',
        recorded:
            'Opgeslagen op {date} zonder resultaat ({objective}; {solver}, {config})',
        rungAtState: 'Nu',
        rungsDown:
            '{count, plural, one {Na {count, number} verlies} other {Na {count, number} verliezen}}',
        rungsUp:
            'Na {count, plural, one {{count, number} winst} other {{count, number} winsten}}',
        samplesUnavailable: 'Niet getoond: {reason}.',
        solved: 'Berekend op {date} in {seconds} s ({objective}; {solver}, {config})',
        stage: {
            eval: 'Risico per evaltrade, na elk verlies',
            funded: 'Risico per funded trade, na elk verlies',
        },
        stale: {
            'newer-payout':
                'Je had hierna een payout, dus je saldo kan nu lager zijn.',
            'newer-snapshot': 'Je hebt hierna een nieuwer saldo ingevuld.',
            'plan-rules-changed':
                'De regels van het plan zijn hierna gewijzigd.',
            'solver-version-changed':
                'De manier van berekenen is hierna gewijzigd.',
        },
        unstoredPlacement:
            'Berekend met een ander instrument en een andere stop dan je hierboven hebt ingevuld.',
        validated: 'Gecontroleerd.',
        validatedBy: 'Gecontroleerd ({reference}).',
        value: {
            'after-loss':
                'Na een verlies{risk, select, none {} other { bij {risk}}}: waarde {value}{adjusted, select, none {} other { (gecorrigeerd voor tempo {adjusted})}}',
            'after-win':
                'Na een winst{risk, select, none {} other { bij {risk}}}: waarde {value}{adjusted, select, none {} other { (gecorrigeerd voor tempo {adjusted})}}',
            candidate:
                'Kandidaat-risico{risk, select, none {} other { {risk}}}: waarde {value}{adjusted, select, none {} other { (gecorrigeerd voor tempo {adjusted})}}',
            current:
                'Jouw stand: waarde {value}{adjusted, select, none {} other { (gecorrigeerd voor tempo {adjusted})}}',
        },
        valuesHidden: 'Waarden staan er zodra dit is gecontroleerd.',
    },
    emptyConsistency:
        'Vandaag past geen trade binnen de consistentieregel. Je mag handelen, maar je payout komt dan later.',
    emptyNoTrade: 'Je kunt vandaag geen trade nemen.',
    figure: {
        bustRate: 'Kans om het account te verliezen',
        cashFromHere: 'Verwacht vanaf nu',
        costPerFunded: 'Kosten per funded account',
        creditFreeCash: 'Uitbetaald vanaf nu',
        creditFreeMonthlyNet: 'Uitbetaald per maand',
        daysToFunded: 'Dagen tot funded',
        freshPassRate: 'Kans om te slagen, nieuwe eval',
        monthlyNet: 'Netto per maand',
        monthlyNetExpected: 'Verwacht per maand',
        passRate: 'Kans om te slagen',
        realizedCash: 'Uitbetaald vanaf nu',
        realizedMonthlyNet: 'Uitbetaald per maand',
        remainingCost: 'Kosten tot funded, vanaf nu',
        sessionsToPayout: 'Dagen tot de eerste payout',
    },
    firmMinimum:
        'Het minimum van de firm is {minimum}, meer dan jouw {requested}.',
    fundedRefusal: {
        'ladder-rung-below-one-contract':
            'Een van de risico’s is te klein voor één contract bij deze stop.',
        'no-candidates':
            'Voor dit plan en deze stop is er niets te vergelijken.',
        'percent-needs-stop': 'Kies eerst een instrument en een stop.',
    },
    headline: '{rule}, met je saldo van {date}.',
    ladder: {
        certainPass:
            'Elke gesimuleerde poging slaagde, maar dat betekent niet dat die van jou zeker slaagt.',
        fastest: 'Snelste ladder: {ladder}.',
        fastestFromState: 'Snelste ladder vanaf nu: {ladder}.',
        freshAttempt:
            'Een nieuwe eval: {passRate} kans om te slagen, {passDays} dagen als die slaagt, {failDays} dagen als die mislukt.',
        noneScored: 'Geen enkele ladder was te vergelijken.',
        recorded:
            'Uit {date, select, none {een eerdere berekening} other {je berekening van {date}}}: {ladder}. {passRate} kans om te slagen, {days} dagen, {cost} per funded account.',
        recordedStale: 'Dit resultaat is verouderd.',
    },
    limitName: {
        'ceiling-cap': 'Winst om te stoppen',
        'consistency-cap': 'Consistentieregel',
        'cushion-cap': 'Alles wat er van je buffer over is',
        'daily-loss-cap': 'Limiet voor dagverlies',
        'daily-profit-cap': 'Winst om te stoppen',
        'no-cushion': 'Geen buffer meer',
        'personal-cap': 'Je eigen limiet',
        'remaining-target-cap': 'Nog tot het winstdoel',
    },
    limits: {
        both: 'Telt je eigen limieten mee: je stopt voor de dag bij {loss} verlies of {profit} winst.',
        ladder: 'De ladder is verkleind om binnen je limieten te blijven.',
        loss: 'Telt je eigen limiet mee: je stopt voor de dag bij {loss} verlies.',
        profit: 'Telt je eigen limiet mee: je stopt voor de dag bij {profit} winst.',
    },
    nextPayout: {
        expected:
            '{sessions} handelsdagen tot de eerste payout {among} ({evidence}).',
        statement: '{statement} ({evidence}).',
    },
    optimumLabel: {
        ownRequest: '{source}: jouw payoutbedrag {amount}',
    },
    ownPayoutRequest: 'Jouw payoutbedrag {amount}.',
    payout: {
        notEligible: 'Nog geen payout. {reason}',
        request:
            'Vraag {amount} aan; {cushion} blijft in het account ({basis}).',
        unreachable: 'Met je regels is deze payout niet mogelijk.',
        waitCalendarDays:
            'Wacht nog {count, plural, one {{count, number} dag} other {{count, number} dagen}}.',
        waitNoEstimate: 'Het is niet bekend hoelang je moet wachten.',
        waitProfit: 'Je hebt nog {amount} winst nodig.',
        waitQualifyingDays:
            'Je hebt nog {count, plural, one {{count, number} payoutdag} other {{count, number} payoutdagen}} nodig.',
    },
    simulations:
        '{trials} simulaties{seed, select, none {} other { (nummer {seed})}}.',
    source: {
        documented: 'Jouw regels',
        'dp-at-state': 'Beste risico per trade, vanaf nu',
        'funded-sweep-fresh': 'Funded handelen, nieuw account',
        'funded-sweep-from-state': 'Funded handelen, vanaf nu',
        'ladder-search-fresh': 'Beste ladder, nieuw account',
        'ladder-search-from-state': 'Beste ladder, vanaf nu',
        'ledger-recorded-ladder': 'Eerder gevonden ladder',
        'next-payout-projection': 'Volgende payout',
        'payout-size-sweep': 'Payoutbedragen vergeleken',
    },
    uncertain: '{value} ± {standardError}',
    winner: {
        belowOneContract:
            'Beste: {candidate}, {risk} bij een buffer van {cushion}. Dat is te klein voor één {symbol}-contract met een stop van {stop} punten.',
        contracts:
            'Beste: {candidate}, {risk} bij een buffer van {cushion}. Dat zijn {count, plural, one {{count, number} {symbol}-contract} other {{count, number} {symbol}-contracten}} ({contractRisk}) met een stop van {stop} punten.',
        plain: 'Beste: {candidate}, {risk} bij een buffer van {cushion}.',
    },
};
