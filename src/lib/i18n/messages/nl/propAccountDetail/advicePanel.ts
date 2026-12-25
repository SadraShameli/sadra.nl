import { type accountDetailAdvicePanelMessages } from '~/lib/i18n/messages/en/propAccountDetail/advicePanel';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailAdvicePanelMessages: Translated<
    typeof accountDetailAdvicePanelMessages
> = {
    assumptions: {
        bias: {
            conservative: '{text} Dat maakt de cijfers iets te laag.',
            optimistic: '{text} Dat maakt de cijfers iets te hoog.',
        },
        empty: 'Alles wat je hebt ingevuld is gebruikt',
        unverified: 'De regels van deze firm zijn nog niet gecontroleerd.',
    },
    candidates: {
        best: 'Beste voor één trade',
        column: {
            continuation: 'Met de laatste open payout',
            contracts: 'Contracten',
            creditFree: 'Wat je ontvangt',
            netOfDurationCharge: 'Waarde, met de tijd meegeteld',
            risk: 'Risico',
        },
        documentedRung: 'Jouw regel',
        documentedStays:
            'Jouw regel blijft je plan. Dit vergelijkt alleen wat één trade doet met elk risico.',
        hazardLabel: 'Hoe dit is berekend',
        none: 'Er is niets om te vergelijken.',
        notModeled: 'Niet berekend voor dit account.',
    },
    computeFailed: 'Het advies kon niet worden berekend',
    dailyPlan: {
        amountBecause: '{amount} ({reason})',
        cannotPlace:
            '{count, plural, one {Trade} other {Trades}} {trades}: te klein voor één contract bij deze stop.',
        cannotPlaceAtRisk:
            '{count, plural, one {Trade} other {Trades}} {trades}: te klein voor één contract bij deze stop, dat {risk} riskeert.',
        dailyLossCap: 'Maximaal verlies vandaag',
        dailyProfitCeiling: 'Stop vandaag bij een winst van',
        placementNotChecked:
            'Voor evals wordt niet gecontroleerd of een trade groot genoeg is voor één contract.',
        ruleProfitCeiling: 'Meeste winst die de regels vandaag toestaan',
        rungs: 'Je trades voor vandaag',
        siblingFits: '{contracts} {symbol} passen en riskeren {risk}.',
        sizeInContracts: 'Contracten tonen',
        stop: 'Stop voor vandaag: {reason}',
        stopReason: '{reason} ({caps})',
        tradesPerWindow: 'Trades per tijdvak, hoogstens',
    },
    decisions: {
        accept: '{risk} overnemen',
        acceptDescription:
            'Het wordt opgeslagen als je beslissing van vandaag. Later kun je het vergelijken met wat je echt hebt geriskeerd.',
        accepted: 'Risico overgenomen.',
        acceptTitle: 'Een risico van {risk} per trade overnemen?',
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
        followed:
            '{followed} van {measured, select, 1 {1 beslissing} other {{measured} beslissingen}} gevolgd, binnen {step} van het advies.',
        notRecorded: 'Niet ingevuld',
        record: 'Risico opslaan',
        recordActual: 'Echt risico invullen',
        row: 'de beslissing van {date}',
    },
    dp: {
        loadFailed: 'De opgeslagen berekeningen konden niet worden geladen',
        notValidated: 'Niet gecontroleerd',
        sample: '{label}, buffer {cushion}: {risks}',
        stale: 'Verouderd',
        validated: 'Gecontroleerd',
    },
    firmCountConsequence:
        'Controleer zelf of deze payout het account live zet.',
    headline: {
        none: 'Er is nu geen advies voor deze fase.',
    },
    inactive: {
        detail: 'Dit account is beëindigd of gearchiveerd.',
        title: 'Geen advies voor dit account',
    },
    instrument: 'Instrument',
    noSnapshot: {
        description: 'Het advies gebruikt je laatste saldo.',
        title: 'Voeg een nieuw saldo toe om advies te krijgen',
    },
    notModeled: {
        ledgerOnly: 'Van dit account houd je alleen het geld bij.',
        title: 'Geen advies voor dit account',
        unresolvedPlan: 'Het plan van dit account is niet gevonden.',
    },
    optima: {
        column: {
            figures: 'Cijfers',
            source: 'Berekening',
        },
        empty: 'Niets berekend voor deze fase',
    },
    payout: {
        heldByCushion:
            'De buffer die je houdt bepaalt hoeveel je hoogstens kunt opnemen.',
        horizonCredit: 'Nog open aan het einde van de simulatie: {amount}.',
        met: 'Gehaald:',
        open: 'Open:',
        ready: {
            flag: 'Je riskeert {excess} meer dan je regels toestaan, terwijl er een payout klaarstaat.',
            flagTitle: 'Te veel risico',
            lesson: 'Neem eerst de payout. Riskeer het account niet voor een grotere.',
        },
        received: 'Je ontvangt',
        requested: 'Payout om aan te vragen',
        stake: {
            continuing: 'Doorhandelen',
            leftOut: 'Niet berekend: {reason}',
            notModeled: 'Niet berekend voor dit account.',
            requesting: 'Nu aanvragen',
            title: 'Nu aanvragen of doorhandelen',
            whatIf: 'Doorhandelen met {risk} risico',
        },
        withdrawable: 'Hoogstens nu op te nemen',
    },
    reasonsEmpty: 'De beste keuze is gelijk aan je regels.',
    rebuyLagConsequence:
        'Een datum van een van je accounts klopt niet, dus de tijd tussen accounts telt als nul. Zie de meldingen bij “Prop-accounts”.',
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
        dp: 'Opgeslagen berekening van het beste risico',
        nextTrade: 'Wat de volgende trade kan doen',
        optima: 'Beste keuzes volgens de simulatie',
        payout: 'Payout',
        riskCheck: 'Controleer eerst een risico',
        today: 'Je trades voor vandaag',
    },
    signIn: {},
    stopInvalid: 'Vul een stop van {min} tot {max} punten in.',
    swing: {
        aboutSame: 'Ongeveer gelijk',
        average:
            'Het account is nu {now} waard en na de eerste trade gemiddeld {average}.',
        bust: 'Als je trade {trade} verliest, ben je het account kwijt. Een nieuwe eval kost {fee}{lag, select, none {} other { en begint na {lag} dagen}}.',
        column: {
            chance: 'Kans op winst',
            loss: 'Bij verlies',
            risk: 'Risico',
            trade: 'Trade',
            win: 'Bij winst',
        },
        leftOut: 'Trade {trade}: niet berekend: {reason}',
        notModeled: 'Trade {trade}: niet berekend voor dit account.',
        trade: 'Trade {trade}',
    },
    values: {
        atStop: 'Dit rekent met hele contracten bij je stop, dus het kan afwijken van de waarde bovenaan.',
        idle: 'De waarde is nu niet te berekenen voor dit account.',
        noOutcome: 'De berekening gaf geen waarde voor dit account.',
        noTrade: 'Je kunt vandaag geen trade nemen.',
        retry: 'Opnieuw proberen',
    },
    withoutPlan: {
        outdated:
            'Je trades voor vandaag staan hier zodra je het saldo van vandaag invult.',
        rulesChanged:
            'Er zijn geen trades voor vandaag, omdat de regels van het plan zijn gewijzigd sinds je dit account kocht.',
        suspended:
            'Een opgeschort account krijgt geen advies. Maak het actief om weer advies te zien.',
    },
};
