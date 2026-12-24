import { type accountDetailAdvicePanelMessages } from '~/lib/i18n/messages/en/propAccountDetail/advicePanel';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailAdvicePanelMessages: Translated<
    typeof accountDetailAdvicePanelMessages
> = {
    accountSuspended: {
        detail: 'Voor een opgeschort account worden geen sizing, dagplan, payoutadvies, waardecijfers of risicocheck getoond. Zet de status van het account terug op Actief om weer advies te zien.',
        title: 'Dit account is opgeschort',
    },
    assumptions: {
        bias: {
            conservative: 'voorzichtig',
            neutral: 'neutraal',
            optimistic: 'optimistisch',
        },
        empty: 'Er zijn geen standaardwaarden gebruikt',
        unverified:
            '<badge>niet geverifieerd</badge> De gegevens van de firm waarop deze cijfers berusten hebben geen verificatiedatum.',
    },
    candidates: {
        column: {
            continuation: 'Vervolgwaarde (met credit)',
            contracts: 'Contracten',
            creditFree: 'Na aftrek van kosten voor de duur (zonder credit)',
            netOfDurationCharge: 'Na aftrek van kosten voor de duur',
            note: 'Notitie',
            rank: 'Rang',
            risk: 'Risico',
        },
        documentedRung: 'Gedocumenteerde rung',
        documentedStays:
            'De gedocumenteerde rung blijft je plan: deze tabel vergelijkt één trade en verandert dat niet.',
        engineOptimum: 'Optimum van de engine voor deze ene stap',
        hazardLabel:
            'Aannames over de live-overgang en de payouttrigger achter de risicokandidaten',
        intro: '{label}; {basis}.',
        none: 'Er zijn geen risicokandidaten berekend.',
        notModeled: 'Risicokandidaten zijn niet gemodelleerd voor dit account.',
    },
    computeFailed: 'Het advies kon niet worden berekend',
    computing: 'Advies berekenen',
    dailyPlan: {
        cannotPlace:
            '{count, plural, one {Trade} other {Trades}} {trades} {count, plural, one {is} other {zijn}} niet te plaatsen: onder één contract bij deze stop.',
        cannotPlaceAtRisk:
            '{count, plural, one {Trade} other {Trades}} {trades} {count, plural, one {is} other {zijn}} niet te plaatsen: onder één contract bij deze stop, waarbij één contract {risk} riskeert.',
        dailyLossCap: 'Dagelijkse verlieslimiet {amount}. {reason}',
        dailyProfitCeiling: 'Winstplafond voor vandaag {amount}. {reason}',
        placementNotChecked:
            'Voor evaluatieaccounts wordt niet gecontroleerd of een trade bij de ingevulde stop te plaatsen is, dus een trade hierboven kan nog steeds onder één contract liggen.',
        ruleProfitCeiling: 'Winstplafond volgens de regels {amount}. {reason}',
        rungs: 'Rungs van het plan van vandaag',
        sizeInContracts: 'Grootte in contracten',
        stop: 'Stop voor vandaag: {reason}',
        stopReason: '{reason} ({caps})',
        value: 'Waarde nu {now}; na een winst {win}; na een verlies {loss} (verwachte cash zonder credit, als de volgende trade op de eerste rung wordt genomen).',
    },
    decisions: {
        accept: 'Grootte accepteren',
        accepted: 'Voorstel geaccepteerd',
        actualFor: 'Werkelijk risico voor de beslissing van {date}',
        actualRecorded: 'Werkelijk risico vastgelegd',
        actualRisk: 'Werkelijk risico',
        adherence: {
            followed: 'gevolgd',
            followedRatio: '{share} van de geaccepteerde grootte, gevolgd',
            notFollowed: 'niet gevolgd',
            notFollowedRatio:
                '{share} van de geaccepteerde grootte, niet gevolgd',
        },
        alreadyAccepted: 'Al geaccepteerd',
        column: {
            accepted: 'Geaccepteerd',
            actual: 'Werkelijk',
            adherence: 'Naleving',
            decidedOn: 'Besloten op',
            headline: 'Hoofdadvies',
        },
        empty: 'Nog geen sizingbeslissingen vastgelegd',
        followed:
            '{followed} van de {measured} beslissingen met een vastgelegd werkelijk risico gevolgd, binnen {step} van de geaccepteerde grootte.',
        notRecorded: 'Niet vastgelegd',
        record: 'Werkelijk risico opslaan',
        recordActual: 'Werkelijk risico vastleggen',
        row: 'de beslissing van {date}',
    },
    dp: {
        empty: 'Voor dit account is nog geen DP-oplossing opgeslagen. Een DP-oplossing is een exacte zoekopdracht naar het beste risico per trade vanuit het saldo en de regels van dit account; dat duurt te lang in de browser, dus het wordt vooraf berekend en hier getoond zodra het is opgeslagen.',
        emptyHint:
            'Voer prop advise --dp --store uit op de opdrachtregel om er een toe te voegen.',
        loadFailed: 'De opgeslagen DP-oplossingen konden niet worden geladen',
        loading: 'De opgeslagen DP-oplossingen laden.',
        notValidated: 'Niet gevalideerd',
        sample: '{label}, cushion {cushion}: {risks}',
        stale: 'Verouderd',
        validated: 'Gevalideerd',
    },
    firmCountConsequence:
        'Het advies hieronder controleert geen live-trigger voor de hele firm, dus een payout die het toont kan er een zijn waarbij de firm je live zet.',
    headline: {
        firstRung: '{basis}, eerste rung {risk}',
        none: 'Voor deze fase geldt nu geen gedocumenteerde sizing.',
    },
    inactive: {
        detail: 'Dit account is beëindigd of gearchiveerd, dus er is geen grootte of payout om iets mee te doen.',
        title: 'Geen advies voor dit account',
    },
    instrument: 'Instrument',
    loading: 'Advies laden',
    nextAction: 'Volgende actie: {action}',
    noSnapshot: {
        description: 'Het sizingadvies wordt berekend uit het laatste saldo.',
        title: 'Geen advies tot er een saldo is vastgelegd',
    },
    notModeled: {
        ledgerOnly:
            'Dit is een kasboekaccount, dus de engine kan er geen advies voor berekenen.',
        title: 'Advies is niet gemodelleerd voor dit account',
        unresolvedPlan: 'Het plan van het account kon niet worden herleid.',
    },
    optima: {
        column: {
            result: 'Resultaat',
            source: 'Bron',
        },
        empty: 'Geen optima van de engine opgevraagd voor deze fase',
        figure: '{label} {value}',
    },
    payout: {
        horizonCredit: 'Horizoncredit van de engine {amount}',
        netAfterSplit: 'Netto na de winstverdeling {amount}',
        ready: {
            body: 'Dit account kan nu opnemen. De gedocumenteerde rungs hieronder zijn ongewijzigd: dat je kunt opnemen verandert de sizing van vandaag niet.',
            flag: 'Het risico dat je hebt ingevuld of vastgelegd ligt {excess} boven de gedocumenteerde rung terwijl dit account kan opnemen.',
            flagTitle: 'Let op: risico boven de gedocumenteerde rung',
            hazardLabel:
                'Aannames over de live-overgang en de payouttrigger achter de payout-aanvraag',
            lesson: 'Onthoud: riskeer het account niet over meerdere trades voor een grotere payout als je nu kunt opnemen.',
            title: 'Payout aanvragen',
        },
        stake: {
            continuing: 'Doorgaan: {value}',
            leftOut: 'EV op het spel: weggelaten: {reason}',
            notModeled: 'EV op het spel is niet gemodelleerd voor dit account.',
            receive: 'Je ontvangt nu {amount}, na de winstverdeling.',
            requesting: 'Nu aanvragen: {value}',
            title: 'EV op het spel',
            whatIf: 'wat als: je gedocumenteerde rung is ongewijzigd (QV-18): doorgaan met {risk} risico is {value} waard.',
        },
    },
    reasonsEmpty: 'Geen verschillen met de gedocumenteerde regel',
    rebuyLagConsequence:
        'Het advies hieronder gaat uit van nul dagen wachttijd bij opnieuw kopen, wat optimistisch is. Herstel de opgeslagen datum die in de meldingen op het accountoverzicht staat.',
    recomputing:
        'Het advies wordt opnieuw berekend. De cijfers hieronder horen bij de vorige invoer. Een grootte accepteren kan niet tot het klaar is.',
    retry: 'Opnieuw proberen',
    retryRefresh: 'Opnieuw verversen',
    rung: {
        column: {
            cappedBy: 'Beperkt door',
            risk: 'Risico',
            runningLoss: 'Totaal verlies daarna',
            takeProfit: 'Take profit',
            trade: 'Trade',
        },
    },
    section: {
        candidates: 'Risicokandidaten voor één stap',
        decisions: 'Beslissingenlog',
        dp: 'Opgeslagen DP-oplossingen',
        nextTrade: 'Wat de volgende trade met de waarde doet',
        optima: 'Optima van de engine',
        payout: 'Payoutadvies',
        reasons: 'Redenen',
        riskCheck: 'Controleer een risico voordat je het neemt',
        today: 'Plan van vandaag',
    },
    sessionFailed: 'De sessie kon niet worden gelezen',
    signIn: {
        detail: 'Log in om sizingadvies voor dit account te berekenen.',
        title: 'Log in om het advies te zien',
    },
    stopInvalid: 'Vul een stopafstand van {min} tot {max} punten in',
    swing: {
        bust: 'Bij een verlies hier is het account verloren: de waarde daarna is een verse eval, gekocht {lag, select, none {zonder aangenomen wachttijd bij opnieuw kopen} other {na een wachttijd bij opnieuw kopen van {lag} dagen}}, na aftrek van de vervangingskosten van {fee}.',
        delta: '{amount} EV',
        deltaWithSpread: '{amount} EV (± {spread})',
        leftOut: 'Trade {trade}: weggelaten: {reason}',
        notModeled:
            'Trade {trade}: de waarde van deze trade is niet gemodelleerd voor dit account.',
        row: 'Trade {trade}, risico {risk} ({unit}), 1:{rr}: winst: {win}, verlies: {loss}; kans op winst {chance}.',
    },
    title: 'Sizingadvies',
    tree: {
        afterLoss: 'Na een verlies ({chance}): {value}',
        afterWin: 'Na een winst ({chance}): {value}',
        continuation:
            'Vervolgwaarde (zonder credit), p × V(winst) + (1 - p) × V(verlies): {value}',
        label: 'Waardeboom voor één stap',
        now: 'Nu: {value}',
        replacement:
            'Let op: een verlies waardoor het account verloren is, wordt gewaardeerd als een verse eval na aftrek van {fee} vervangingskosten.',
    },
    values: {
        computing: 'Waardeweergaven berekenen',
        idle: 'De waardeweergaven zijn niet beschikbaar voor deze stand van het account.',
        noOutcome:
            'De adviesberekening gaf geen waarderesultaat terug voor dit account.',
        noTrade:
            'Er is vandaag geen trade te plaatsen, dus er is geen volgende trade om te waarderen.',
        retry: 'Waardeweergaven opnieuw proberen',
        runSettings: 'Instellingen van de runs',
        runSettingsAndAssumptions: 'Instellingen en aannames van de runs',
        valuationAssumption: 'Aanname bij de waardering',
    },
};
