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
        'Beste payoutbedrag {size}{sensitivity, select, sensitive { (een ander bedrag is het beste als je alleen telt wat je ontvangt)} other {}}. {figures}',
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
    fundedCash:
        'Verwacht vanaf nu {expected}, waarvan {realized} wordt uitbetaald.',
    fundedMonthlyNet:
        'Verwacht per maand {expected}, waarvan {realized} wordt uitbetaald.',
    fundedRefusal: {
        'ladder-rung-below-one-contract':
            'Een van de risico’s is te klein voor één contract bij deze stop.',
        'no-candidates':
            'Voor dit plan en deze stop is er niets te vergelijken.',
        'percent-needs-stop': 'Kies eerst een instrument en een stop.',
    },
    headline: '{rule}, {date}',
    ladder: {
        certainPass:
            'Elke gesimuleerde poging slaagde, maar dat betekent niet dat die van jou zeker slaagt.',
        fastest:
            'Snelste ladder: {ladder}. {passRate} kans om te slagen, {days} dagen, {cost} per funded account.',
        fastestFromState:
            'Snelste ladder vanaf nu: {ladder}. {passRate} kans om te slagen, {days} dagen, nog {cost} uit te geven.',
        freshAttempt:
            'Een nieuwe eval: {passRate} kans om te slagen, {passDays} dagen als die slaagt, {failDays} dagen als die mislukt.',
        noneScored: 'Geen enkele ladder was te vergelijken.',
        recorded:
            'Eerder gevonden ladder: {ladder}. {passRate} kans om te slagen, {days} dagen, {cost} per funded account ({file}, {section}, {row}).',
        recordedStale: 'Dit resultaat is verouderd.',
    },
    limiter: {
        balanceShare: 'de limiet van {share} van de winst ({amount})',
        none: 'de buffer die je houdt',
        request: 'de limiet van {amount} per payout',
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
        candidate: '{source}: {candidate}',
        ownRequest: '{source}: jouw payoutbedrag {amount}',
        request: '{source}: payouts van {amount}',
    },
    ownPayoutRequest: 'Jouw payoutbedrag {amount}. {figures}',
    payout: {
        notEligible: 'Nog geen payout: {reason}',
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
    provenance: {
        computed: 'berekend op {date}',
        fingerprint: 'versie van de planregels {fingerprint}',
        firmData: 'regels van de firm gecontroleerd op {date}',
        firmDataUnverified: 'regels van de firm niet gecontroleerd',
        noOpenItems: 'geen open vragen',
        noSimulation: 'niet gesimuleerd',
        openItems:
            '{count, plural, one {{count, number} open vraag} other {{count, number} open vragen}}',
        simulated: '{trials} simulaties',
        simulatedWithSeed: '{trials} simulaties (nummer {seed})',
        snapshot: 'saldo van {date}',
        solver: 'versie {version}',
    },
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
    stale: {
        'funded-snapshot-stale': 'Je laatste saldo is te oud.',
        message: 'Vul het saldo van vandaag in om weer advies te krijgen.',
        'plan-rules-changed':
            'De regels van het plan zijn gewijzigd sinds je dit account kocht.',
        'session-snapshot-stale':
            'Je laatste saldo is meer dan één handelsdag oud.',
    },
    startBasis: {
        fresh: 'met een nieuw account',
        'from-state': 'vanaf nu',
    },
    sweepFresh:
        '{expected} netto per maand, waarvan {creditFree} wordt uitbetaald; {bust} kans om het account te verliezen.',
    sweepFromState:
        '{expected} verwacht vanaf nu, waarvan {creditFree} wordt uitbetaald; {bust} kans om het account te verliezen.',
    uncertain: '{value} ± {standardError}',
    windowRule:
        'Hoogstens {count, plural, one {één trade} other {{count, number} trades}} per venster',
    winner: {
        belowOneContract:
            'Beste: {candidate}, {risk} bij een buffer van {cushion}. Dat is te klein voor één {symbol}-contract met een stop van {stop} punten.',
        contracts:
            'Beste: {candidate}, {risk} bij een buffer van {cushion}. Dat zijn {count, plural, one {{count, number} {symbol}-contract} other {{count, number} {symbol}-contracten}} ({contractRisk}) met een stop van {stop} punten.',
        plain: 'Beste: {candidate}, {risk} bij een buffer van {cushion}.',
    },
    withdrawable: 'Je kunt {amount} opnemen, vanwege {limiters}',
};
