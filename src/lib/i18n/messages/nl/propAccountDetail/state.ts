import { type accountDetailStateMessages } from '~/lib/i18n/messages/en/propAccountDetail/state';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailStateMessages: Translated<
    typeof accountDetailStateMessages
> = {
    alerts: {
        loading: 'Meldingen laden',
        notChecked: {
            dayLoss:
                'De melding voor een groot dagverlies wordt hier niet gecontroleerd omdat je kosten en de stortingen en opnames van je bankroll niet op deze pagina zijn geladen.',
            decisions:
                'De melding voor risico boven de gedocumenteerde rung op een payoutklaar account wordt hier niet gecontroleerd omdat je sizingbeslissingen niet op deze pagina zijn geladen.',
            withdrawableDrop:
                'De melding voor een daling van het opneembare bedrag van een payoutklaar account wordt hier niet gecontroleerd omdat je accountgeschiedenis niet op deze pagina is geladen.',
        },
    },
    allAccounts: 'Alle accounts',
    asOf: 'Per {date}',
    bust: {
        empty: 'Geen onderbouwing vastgelegd.',
        kind: {
            structural:
                'Structureel: er is een regel overtreden, geen drawdown bereikt tijdens het traden binnen het plan',
            unknown: 'Onbekend: er is te weinig vastgelegd om dit te bepalen',
            'within-plan':
                'Binnen het plan: de gedocumenteerde regels zijn gevolgd en de drawdown is toch bereikt',
        },
        title: 'Waarom het account verloren ging',
    },
    computingHeader: 'Waarde en volgende actie berekenen',
    consistency: {
        evaluated:
            'Beste dag {bestDay} van {total} totale winst, tegenover {rule}{violated, select, yes {, overtreden} other {}}{note, select, none {} other { ({note})}}.',
        noRule: 'Voor deze fase geldt geen consistency-regel.',
        notEvaluated:
            'niet beoordeeld: er is nog geen beste dag vastgelegd tegenover {rule}.',
    },
    cushion: 'Cushion',
    dashboardName: '{plan}, naam op het dashboard {alias}',
    empty: {
        description:
            'De ondergrens, de lock en de cushion worden gereconstrueerd uit het laatste saldo.',
        title: 'Voer een saldo in om de accountstand te zien',
    },
    firmCountConsequence:
        'De accountstand wordt niet getoond, omdat die de payouts meetelt die bij de hele firm zijn uitbetaald of aangevraagd richting een live-trigger voor de hele firm.',
    floor: 'Ondergrens',
    history: {
        asOf: 'Per',
        balance: 'Saldo',
        balanceHistory: 'Saldogeschiedenis',
        deleted: 'Snapshot verwijderd',
        deleteDescription:
            'Dit verwijdert de snapshot van het saldo definitief.',
        deleteTitle: 'Deze snapshot verwijderen?',
        empty: 'Nog geen saldo’s vastgelegd',
        event: 'Gebeurtenis',
        highestEod: 'Hoogste aan het einde van een dag',
        latest: 'Laatste saldo <strong>{balance}</strong> per {date}{highest, select, none {} other {, hoogste saldo aan het einde van een dag {highest}}}{days, select, none {} other {, {days} handelsdagen}}',
        lifecycleEvents: 'Accountgebeurtenissen',
        row: 'de snapshot van {date}',
        tradingDays: 'Handelsdagen',
    },
    ledgerOnlyPlan: {
        accountSize: 'Accountgrootte',
        note: 'Dit plan is niet gemodelleerd, dus de engine waardeert dit account nooit: hier staan geen planregels, projecties of sizingadvies. De kosten en payouts tellen wel mee in alle cijfers over cash, firms en de funnel. Zet het om naar een gemodelleerd plan zodra het plan is gemodelleerd.',
        plan: 'Plan',
        tracking: 'Bijhouden',
    },
    live: {
        approximation:
            'Voor dit plan bestaat alleen een livemodel op firmniveau, dus deze regels zijn een benadering.',
        contractLimit: 'Contractlimiet',
        cushionPercent: 'Percentage van de cushion',
        dailyLossLimit: 'Daily loss limit',
        drawdown: 'Drawdown',
        drawdownValue: '{amount} {kind}',
        micros: '{count} micro’s',
        minimumPayout: 'Minimale payout-aanvraag',
        minis: '{count} mini’s',
        no: 'nee',
        noRule: 'Voor de livefase van dit plan is zo’n regel niet gedocumenteerd.',
        notModeled: 'Voor dit plan is geen livefase gemodelleerd',
        pending: 'Voer een livesaldo in om de liveregels te zien',
        requiresLock: 'Lock vereist voor opname',
        yes: 'ja',
    },
    liveNotModeled:
        'Voor dit plan is geen livefase gemodelleerd, dus de ondergrens en de lock worden niet gereconstrueerd.',
    loading: 'Accountstand laden',
    lock: 'Lock',
    locked: 'vastgezet',
    noFirmAccount:
        'De accountlijst bevat geen account van deze firm, dus het aantal payouts kon niet worden berekend.',
    notLocked: 'niet vastgezet',
    performance: {
        incomparable: {
            'funded-reset':
                'Sinds de vorige snapshot was er een funded reset, dus de verandering is niet te vergelijken.',
            'live-not-modeled':
                'Voor dit plan is geen livefase gemodelleerd, dus de verandering sinds de vorige snapshot kan niet worden getoond.',
            'no-previous-snapshot':
                'Er is nog geen vorige snapshot om mee te vergelijken.',
            'stage-change':
                'Het account is sinds de vorige snapshot van fase veranderd, dus de verandering is niet te vergelijken.',
        },
        since: '{profit} sinds de vorige snapshot{pace, select, none {} other { ({pace} per handelsdag over {days})}}{payouts, select, none {} other {, inclusief {payouts} aan payouts die van het saldo zijn afgehaald}}.',
    },
    planPayout: {
        button: 'Een payout plannen voor dit account',
        refusal: {
            'early-withdrawal':
                'De payoutplanner kan dit account niet overnemen, omdat hij de eenmalige vroege opname die je hebt gekozen niet kent.',
            'funded-reset':
                'De payoutplanner kan dit account niet overnemen, omdat hij de funded reset die je hebt gekozen niet kent.',
            'not-funded':
                'De payoutplanner neemt alleen een funded account over dat niet live is.',
            'payout-after-snapshot':
                'De payoutplanner kan dit account overnemen na een nieuwe snapshot, omdat er na de laatste een payout van het account is gegaan.',
            'unreadable-rules':
                'De payoutplanner kan dit account niet overnemen, omdat de persoonlijke regels niet konden worden gelezen en je eigen cushion en limieten zouden ontbreken.',
        },
    },
    planRules: {
        all: '{count, plural, one {Alle {count, number} planregels} other {Alle {count, number} planregels}}',
        name: '{firm} {plan}',
        none: 'Geen',
        optionsTaken: 'Gekozen regelopties',
        unavailable:
            'De planregels kunnen niet worden getoond omdat het opgeslagen plan niet kan worden herleid.',
    },
    refreshFailed: 'Het account kon niet worden vernieuwd',
    replacement: {
        empty: 'Geen onderdeel van een vervangingsketen',
        measuredLag:
            'Gemeten wachttijd bij opnieuw kopen voor dit plan: {days} sessies (n = {n})',
        missing: 'Dit account vervangt een account dat niet meer bestaat.',
        rebuyLagFailed:
            'De wachttijd bij opnieuw kopen kon niet worden gemeten: {reason} Herstel de opgeslagen datum die in de meldingen op het accountoverzicht staat.',
        replacedBy: 'Vervangen door <accounts></accounts>',
        replaces: 'Vervangt <account>{name}</account>',
    },
    rulebookConsequence:
        'De accountstand wordt niet getoond, omdat de sizing van een live account uitgaat van het percentage van de livecushion in je regelboek.',
    section: {
        alerts: 'Meldingen',
        events: 'Gebeurtenissen',
        fees: 'Kosten',
        livePreview: 'Voorbeeld van de overgang naar live',
        liveRules: 'Liveregels',
        payouts: 'Payouts',
        performance: 'Prestaties',
        replacement: 'Vervangingsketen',
        simulate: 'Dit account simuleren',
        snapshots: 'Snapshotgeschiedenis',
        valueAndPayout: 'Waarde en volgende payout vanaf deze stand',
        violations: 'Overtredingen',
    },
    simulate: {
        button: 'Dit account simuleren',
        flag: {
            'eval-sizing-approximated-by-ladder':
                'Je regelboek geeft de eval het maximale risico, wat de link naar de simulator niet kan meenemen. De link benadert het met de gedocumenteerde ladder vanaf een verse start.',
            'funded-risk-unsized':
                'Er zijn geen instrument en stop ingesteld, dus de simulator rekent het funded risico als een vast dollarbedrag zonder hele contracten.',
        },
        freshStart:
            'Verse start: de simulator draait dit plan vanaf dag één met je regelboek, niet vanaf het huidige saldo van dit account',
        lag: 'Wachttijd bij opnieuw kopen van {days} handelsdagen, gemeten over {samples} van je vervangingen met dit plan.',
        live: 'De simulator kan niet starten vanaf een live account.',
        rulebookFailed:
            'Je regelboek kon niet worden geladen, dus de link naar de simulator kan niet worden gemaakt: {reason}',
        rulebookPending:
            'Je regelboek is nog niet geladen, dus de link naar de simulator is nog niet klaar.',
        withMeasuredLag:
            'Openen in de simulator met de gemeten wachttijd van dit plan',
    },
    snapshotForm: {
        add: 'Snapshot toevoegen',
        added: 'Snapshot van {date} toegevoegd',
        title: 'Een snapshot toevoegen',
    },
    storedRecord: {
        fee: {
            description:
                'Dit verwijdert de opgeslagen kosten definitief, zodat je ze opnieuw kunt invoeren.',
            title: 'Deze kosten verwijderen?',
            trigger: 'De kosten verwijderen',
        },
        payout: {
            description:
                'Dit verwijdert de opgeslagen payout definitief, zodat je hem opnieuw kunt invoeren.',
            title: 'Deze payout verwijderen?',
            trigger: 'De payout verwijderen',
        },
        remove: 'Verwijderen',
        snapshot: {
            description:
                'Dit verwijdert de opgeslagen snapshot definitief, zodat je hem opnieuw kunt invoeren.',
            title: 'Deze snapshot verwijderen?',
            trigger: 'De snapshot verwijderen',
        },
        title: 'Een opgeslagen item heeft je aandacht nodig',
    },
    unlistedFirm:
        'Dit account toont de firm als niet in de lijst tot je firms zijn geladen.',
    upgrade: {
        change: 'Dit wijzigt {change}.',
        confirm: 'Ik bevestig deze wijziging',
        done: '{account} volgt nu een gemodelleerd plan',
        intro: 'Kies het plan zodra de firm en de grootte zijn gemodelleerd. Het account houdt zijn kosten, payouts en gebeurtenissen, de naam van het plan wordt vervangen door het plan, en de fase moet een fase zijn die het plan biedt.',
        submit: 'Omzetten',
        title: 'Omzetten naar een gemodelleerd plan',
    },
    valueStrip: 'Waarde en volgende actie',
};
