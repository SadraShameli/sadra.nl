import { type accountDetailAdvicePanelMessages } from '~/lib/i18n/messages/en/propAccountDetail/advicePanel';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailAdvicePanelMessages: Translated<
    typeof accountDetailAdvicePanelMessages
> = {
    accountSuspended: {
        detail: 'Een opgeschort account krijgt geen advies. Maak het actief om weer advies te zien.',
        title: 'Dit account is opgeschort',
    },
    assumptions: {
        bias: {
            conservative: 'Voorzichtig',
            neutral: 'Neutraal',
            optimistic: 'Iets te hoog',
        },
        empty: 'Alles wat je hebt ingevuld is gebruikt',
        unverified:
            '<badge>Niet gecontroleerd</badge> De regels van deze firm zijn nog niet gecontroleerd.',
    },
    candidates: {
        column: {
            continuation: 'Waarde, met de laatste open payout',
            contracts: 'Contracten',
            creditFree: 'Waarde van wat je ontvangt',
            netOfDurationCharge: 'Waarde, met de tijd meegeteld',
            note: 'Notitie',
            rank: 'Plaats',
            risk: 'Risico',
        },
        documentedRung: 'Jouw regel',
        documentedStays:
            'Jouw regel blijft je plan. Dit vergelijkt alleen risico’s voor één trade.',
        engineOptimum: 'Beste voor één trade',
        hazardLabel: 'Hoe dit is berekend',
        intro: '{label}; {basis}.',
        none: 'Er is niets om te vergelijken.',
        notModeled: 'Niet berekend voor dit account.',
    },
    computeFailed: 'Het advies kon niet worden berekend',
    dailyPlan: {
        cannotPlace:
            '{count, plural, one {Trade} other {Trades}} {trades}: te klein voor één contract bij deze stop.',
        cannotPlaceAtRisk:
            '{count, plural, one {Trade} other {Trades}} {trades}: te klein voor één contract bij deze stop, dat {risk} riskeert.',
        dailyLossCap: 'Je kunt vandaag hoogstens {amount} verliezen. {reason}',
        dailyProfitCeiling: 'Stop vandaag bij {amount} winst. {reason}',
        placementNotChecked:
            'Voor evals wordt niet gecontroleerd of een trade groot genoeg is voor één contract.',
        ruleProfitCeiling:
            'De regels staan hoogstens {amount} winst toe. {reason}',
        rungs: 'Je trades voor vandaag',
        sizeInContracts: 'Contracten tonen',
        stop: 'Stop voor vandaag: {reason}',
        stopReason: '{reason} ({caps})',
        value: 'Het account is nu {now} waard, {win} na winst en {loss} na verlies.',
        valueAtStop:
            'Dit rekent met hele contracten bij je stop, dus het kan afwijken van de waarde bovenaan.',
    },
    decisions: {
        accept: 'Dit risico overnemen',
        accepted: 'Risico overgenomen.',
        actualFor: 'Echt risico voor de beslissing van {date}',
        actualRecorded: 'Echt risico opgeslagen.',
        actualRisk: 'Echt risico',
        adherence: {
            followed: 'Gevolgd',
            followedRatio: 'Gevolgd ({share})',
            notFollowed: 'Niet gevolgd',
            notFollowedRatio: 'Niet gevolgd ({share})',
        },
        alreadyAccepted: 'Al overgenomen',
        column: {
            accepted: 'Overgenomen',
            actual: 'Echt',
            adherence: 'Gevolgd',
            decidedOn: 'Datum',
            headline: 'Advies',
        },
        empty: 'Nog geen beslissingen',
        followed:
            'Je volgde {followed} van de {measured} beslissingen, binnen {step} van het advies.',
        notRecorded: 'Niet ingevuld',
        record: 'Risico opslaan',
        recordActual: 'Echt risico invullen',
        row: 'de beslissing van {date}',
    },
    dp: {
        empty: 'Er is geen opgeslagen berekening van het beste risico per trade voor dit account.',
        emptyHint:
            'De berekening duurt lang, dus die draait niet op deze pagina.',
        loadFailed: 'De opgeslagen berekeningen konden niet worden geladen',
        notValidated: 'Niet gecontroleerd',
        sample: '{label}, buffer {cushion}: {risks}',
        stale: 'Verouderd',
        validated: 'Gecontroleerd',
    },
    firmCountConsequence:
        'Controleer zelf of deze payout het account live zet.',
    headline: {
        firstRung: '{basis}: {risk} op de eerste trade',
        none: 'Er is nu geen advies voor deze fase.',
    },
    inactive: {
        detail: 'Dit account is afgelopen of gearchiveerd.',
        title: 'Geen advies voor dit account',
    },
    instrument: 'Instrument',
    nextAction: 'Volgende actie: {action}',
    noSnapshot: {
        description: 'Het advies gebruikt je laatste saldo.',
        title: 'Vul een saldo in om advies te krijgen',
    },
    notModeled: {
        ledgerOnly: 'Van dit account houd je alleen het geld bij.',
        title: 'Geen advies voor dit account',
        unresolvedPlan: 'Het plan van dit account is niet gevonden.',
    },
    optima: {
        column: {
            result: 'Resultaat',
            source: 'Berekening',
        },
        empty: 'Niets berekend voor deze fase',
        figure: '{label} {value}',
    },
    payout: {
        horizonCredit: 'Nog open aan het einde: {amount}',
        netAfterSplit: 'Je ontvangt {amount}',
        ready: {
            body: 'Je kunt nu een payout aanvragen. Je risico voor vandaag blijft gelijk.',
            flag: 'Je riskeert {excess} meer dan je regels toestaan, terwijl er een payout klaarstaat.',
            flagTitle: 'Te veel risico',
            hazardLabel: 'Hoe dit is berekend',
            lesson: 'Neem eerst de payout. Riskeer het account niet voor een grotere.',
            title: 'Payout aanvragen',
        },
        stake: {
            continuing: 'Doorhandelen: {value}',
            leftOut: 'Niet berekend: {reason}',
            notModeled: 'Niet berekend voor dit account.',
            receive: 'Je ontvangt nu {amount}.',
            requesting: 'Nu aanvragen: {value}',
            title: 'Nu aanvragen of doorhandelen',
            whatIf: 'Doorhandelen met {risk} risico is {value} waard.',
        },
    },
    reasonsEmpty: 'Gelijk aan je regels',
    rebuyLagConsequence:
        'Een datum van een van je accounts klopt niet, dus de tijd tussen accounts telt als nul. Zie de meldingen bij “Prop-accounts”.',
    recomputing: 'Wordt opnieuw berekend. Je ziet nog de vorige cijfers.',
    retry: 'Opnieuw proberen',
    retryRefresh: 'Opnieuw proberen',
    rung: {
        column: {
            cappedBy: 'Waarom niet meer',
            risk: 'Risico',
            runningLoss: 'In totaal verloren hierna',
            takeProfit: 'Take profit',
            trade: 'Trade',
        },
    },
    section: {
        candidates: 'Andere risico’s vergeleken',
        decisions: 'Je beslissingen',
        dp: 'Beste risico per trade',
        nextTrade: 'Wat de volgende trade kan doen',
        optima: 'Beste keuzes volgens de simulatie',
        payout: 'Payout',
        reasons: 'Waarom',
        riskCheck: 'Controleer eerst een risico',
        today: 'Vandaag',
    },
    sessionFailed: 'Niet te controleren of je bent ingelogd',
    signIn: {
        detail: 'Log in om advies voor dit account te krijgen.',
        title: 'Log in om het advies te zien',
    },
    stopInvalid: 'Vul een stop van {min} tot {max} punten in.',
    swing: {
        bust: 'Een verlies kost je hier het account. Een nieuwe eval kost {fee}{lag, select, none {} other { en begint na {lag} dagen}}.',
        delta: '{amount} waarde',
        deltaWithSpread: '{amount} ± {spread} waarde',
        leftOut: 'Trade {trade}: niet berekend: {reason}',
        notModeled: 'Trade {trade}: niet berekend voor dit account.',
        row: 'Trade {trade}, risico {risk} ({unit}), {rr}:1: winst {win}, verlies {loss}; {chance} kans op winst.',
    },
    title: 'Advies',
    tree: {
        afterLoss: 'Na een verlies ({chance}): {value}',
        afterWin: 'Na een winst ({chance}): {value}',
        continuation: 'Gemiddelde van beide: {value}',
        label: 'Waarde na één trade',
        now: 'Nu: {value}',
        replacement:
            'Als een verlies je het account kost, telt een nieuwe eval van {fee} mee.',
    },
    values: {
        computing: 'De waarde wordt berekend',
        idle: 'De waarde is nu niet te berekenen voor dit account.',
        noOutcome: 'De berekening gaf geen waarde voor dit account.',
        noTrade: 'Je kunt vandaag geen trade nemen.',
        retry: 'Opnieuw proberen',
        runSettings: 'Hoe dit is berekend',
        runSettingsAndAssumptions: 'Hoe dit is berekend',
        valuationAssumption: 'Hoe dit is berekend',
    },
};
