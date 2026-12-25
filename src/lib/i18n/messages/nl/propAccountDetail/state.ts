import { type accountDetailStateMessages } from '~/lib/i18n/messages/en/propAccountDetail/state';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailStateMessages: Translated<
    typeof accountDetailStateMessages
> = {
    alerts: {
        notChecked: {
            dayLoss:
                'Een groot verlies op een dag wordt alleen op “Prop-accounts” gecontroleerd.',
            decisions:
                'Te veel risico voor een payout wordt alleen op “Prop-accounts” gecontroleerd.',
            withdrawableDrop:
                'Een payout verliezen die klaarstond wordt alleen op “Prop-accounts” gecontroleerd.',
        },
    },
    allAccounts: 'Alle accounts',
    asOf: 'Op {date}',
    bust: {
        empty: 'Hierover is niets vastgelegd.',
        kind: {
            structural: 'Er is een regel overtreden',
            unknown: 'Niet bekend',
            'within-plan': 'Je volgde het plan en verloor toch',
        },
        title: 'Waarom het account verloren ging',
    },
    consistency: {
        evaluated:
            'Je beste dag is {bestDay} van {total} winst; de regel is {rule}{violated, select, yes {, en die is overtreden} other {}}{note, select, none {} other { ({note})}}.',
        noRule: 'Deze fase heeft geen consistentieregel.',
        notEvaluated:
            'Vul je beste dag in om de regel van {rule} te controleren.',
    },
    cushion: 'Buffer',
    dashboardName: '{plan}, bij de firm {alias}',
    empty: {
        description: 'Je ziet dan hoeveel je nog mag verliezen.',
        title: 'Vul eerst een saldo in',
    },
    firmCountConsequence:
        'Je buffer staat er niet, omdat de payouts bij deze firm niet bekend zijn.',
    floor: 'Drawdownlimiet',
    history: {
        asOf: 'Datum',
        balance: 'Saldo',
        balanceHistory: 'Saldo’s',
        deleted: 'Saldo verwijderd.',
        deleteDescription: 'Het saldo wordt definitief verwijderd.',
        deleteTitle: 'Dit saldo verwijderen?',
        empty: 'Nog geen saldo’s',
        event: 'Gebeurtenis',
        highestEod: 'Hoogste aan het einde van een dag',
        latest: 'Laatste saldo <strong>{balance}</strong> op {date}{highest, select, none {} other {, hoogste {highest}}}{days, select, none {} other {, {days} handelsdagen}}',
        lifecycleEvents: 'Gebeurtenissen',
        row: 'het saldo van {date}',
        tradingDays: 'Handelsdagen',
    },
    ledgerOnlyPlan: {
        accountSize: 'Accountgrootte',
        note: 'Je houdt hier alleen het geld bij, dus er is geen advies.',
        plan: 'Plan',
        tracking: 'Wat je bijhoudt',
    },
    live: {
        approximation:
            'Dit zijn de algemene liveregels van de firm, niet die van precies dit plan.',
        contractLimit: 'Contractlimiet',
        cushionPercent: 'Deel van de buffer per trade',
        dailyLossLimit: 'Limiet voor dagverlies',
        drawdown: 'Drawdown',
        drawdownValue: '{amount} {kind}',
        micros: '{count} micro’s',
        minimumPayout: 'Kleinste payout',
        minis: '{count} mini’s',
        no: 'Nee',
        noRule: 'De firm heeft zo’n regel niet voor dit plan.',
        notModeled: 'De liveregels van dit plan zijn niet bekend',
        payoutShare: 'Jouw deel van een payout',
        pending: 'Vul een livesaldo in om de liveregels te zien',
        requiresLock: 'Pas een payout als de drawdown vaststaat',
        yes: 'Ja',
    },
    liveNotModeled: 'De liveregels van dit plan zijn niet bekend.',
    lock: 'Drawdownlimiet blijft staan',
    locked: 'Ja',
    noFirmAccount:
        'Er is geen account van deze firm gevonden, dus het aantal payouts is onbekend.',
    notLocked: 'Nog niet',
    performance: {
        incomparable: {
            'funded-reset':
                'Het account is na het vorige saldo gereset, dus ze zijn niet te vergelijken.',
            'live-not-modeled': 'De liveregels van dit plan zijn niet bekend.',
            'no-previous-snapshot':
                'Er is nog geen eerder saldo om mee te vergelijken.',
            'stage-change':
                'De fase is na het vorige saldo veranderd, dus ze zijn niet te vergelijken.',
        },
        since: '{profit} sinds het vorige saldo{pace, select, none {} other { ({pace} per handelsdag over {days})}}{payouts, select, none {} other {, met {payouts} aan payouts}}.',
    },
    planPayout: {
        button: 'Payout plannen',
        refusal: {
            'early-withdrawal':
                'De payoutplanner kent de vroege opname van dit account niet.',
            'funded-reset':
                'De payoutplanner kent de funded reset van dit account niet.',
            'not-funded': 'De payoutplanner werkt alleen voor funded accounts.',
            'payout-after-snapshot':
                'Vul eerst een nieuw saldo in, want je had een payout.',
            'unreadable-rules':
                'Je eigen limieten voor dit account zijn niet te lezen.',
        },
    },
    planRules: {
        all: '{count, plural, one {Alle {count, number} regels} other {Alle {count, number} regels}}',
        beforeLive:
            'Deze regels golden voordat het account live ging. De regels die nu gelden, staan bij “Liveregels”.',
        name: '{firm} {plan}',
        none: 'Geen',
        optionsTaken: 'Extra opties',
        unavailable:
            'De regels zijn niet te tonen, omdat het plan niet is gevonden.',
    },
    refreshFailed: 'Het account kon niet worden vernieuwd',
    replacement: {
        empty: 'Dit account vervangt geen ander account',
        measuredLag:
            'Dagen tot een nieuw account op dit plan: {days} (uit {n})',
        missing: 'Dit account vervangt een account dat niet meer bestaat.',
        rebuyLagFailed:
            '{reason} Verbeter de datum die bij de meldingen op “Prop-accounts” staat.',
        replacedBy: 'Vervangen door <accounts></accounts>',
        replaces: 'Vervangt <account>{name}</account>',
    },
    rulebookConsequence: 'Je buffer staat er pas als je regelboek geladen is.',
    section: {
        accountState: 'Buffer en drawdown',
        alerts: 'Meldingen',
        events: 'Gebeurtenissen',
        fees: 'Kosten',
        livePreview: 'Als je live gaat',
        liveRules: 'Liveregels',
        payouts: 'Payouts',
        performance: 'Sinds het vorige saldo',
        planRules: 'Planregels',
        replacement: 'Vervangen accounts',
        simulate: 'Dit plan simuleren',
        snapshots: 'Saldo’s',
        valueAndPayout: 'Waarde en volgende payout',
        violations: 'Overtredingen',
    },
    simulate: {
        button: 'Openen in simulator',
        flag: {
            'eval-sizing-approximated-by-ladder':
                'De simulator gebruikt de ladder in plaats van het grootste risico uit je regelboek.',
            'funded-risk-unsized':
                'Zonder instrument en stop worden risico’s niet op hele contracten afgerond.',
        },
        freshStart:
            'De simulator begint met een nieuw account, niet met je huidige saldo',
        lag: '{days} handelsdagen tot een nieuw account, uit {samples} van jezelf.',
        live: 'De simulator werkt niet voor live accounts.',
        rulebookFailed: 'Je regelboek kon niet worden geladen: {reason}',
        rulebookPending: 'Je regelboek wordt nog geladen.',
        withMeasuredLag:
            'Openen in simulator met je eigen dagen tot een nieuw account',
    },
    snapshotForm: {
        add: 'Saldo toevoegen',
        added: 'Saldo van {date} toegevoegd.',
        title: 'Saldo toevoegen',
    },
    storedRecord: {
        fee: {
            description: 'Verwijder de kosten en voeg ze opnieuw toe.',
            title: 'Deze kosten verwijderen?',
            trigger: 'Kosten verwijderen',
        },
        payout: {
            description: 'Verwijder de payout en voeg die opnieuw toe.',
            title: 'Deze payout verwijderen?',
            trigger: 'Payout verwijderen',
        },
        remove: 'Verwijderen',
        snapshot: {
            description: 'Verwijder het saldo en voeg het opnieuw toe.',
            title: 'Dit saldo verwijderen?',
            trigger: 'Saldo verwijderen',
        },
        title: 'Er klopt iets niet in dit account',
    },
    unlistedFirm:
        'Tot je eigen firms geladen zijn, staat deze als “Andere firm”.',
    upgrade: {
        change: 'Dit wijzigt {change}.',
        confirm: 'Ja, wijzig dit',
        done: '{account} heeft nu een plan.',
        intro: 'Kies een plan om advies te krijgen. Kosten, payouts en gebeurtenissen blijven staan.',
        submit: 'Plan kiezen',
        title: 'Kies een plan',
    },
    valueStrip: 'Waarde en wat je nu doet',
};
