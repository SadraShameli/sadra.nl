import { type accountDetailStateMessages } from '~/lib/i18n/messages/en/propAccountDetail/state';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailStateMessages: Translated<
    typeof accountDetailStateMessages
> = {
    afterPayout: 'Na je payout van {amount}',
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
    allAccounts: 'Prop-accounts',
    asOf: 'Op {date}',
    bust: {
        empty: 'Hierover is niets vastgelegd.',
        kind: {
            structural: 'Er is een regel overtreden',
            unknown: 'Niet bekend',
            'within-plan': 'Je volgde het plan en verloor toch',
        },
    },
    consistency: {
        broken: 'Consistentieregel overtreden',
        evaluated:
            'Je beste dag is {bestDay}, je totale winst {total}. De regel: {rule}.',
        met: 'Aan de consistentieregel voldaan',
        notEvaluated:
            'Vul je beste dag in om de regel van {rule} te controleren.',
    },
    cushion: 'Buffer',
    dashboardName: 'Naam bij de firm: {alias}',
    enterBalance: 'Saldo invullen',
    firmCountConsequence:
        'Je buffer staat er niet, omdat de payouts bij deze firm niet bekend zijn.',
    floor: 'Drawdownlimiet',
    history: {
        asOf: 'Datum',
        balance: 'Saldo',
        balanceHistory: 'Saldo’s',
        deleted: 'Saldo verwijderd.',
        deleteDescription: 'Het saldo wordt definitief verwijderd.',
        deleteTitle: 'Het saldo van {amount} op {date} verwijderen?',
        empty: 'Nog geen saldo’s',
        highestEod: 'Hoogste slotsaldo',
        period: {
            all: 'Alles',
            label: 'Periode',
            stage: 'Deze fase',
        },
        row: 'het saldo van {date}',
        tradingDays: 'Handelsdagen',
    },
    live: {
        approximation:
            'Dit zijn de algemene liveregels van de firm, niet die van precies dit plan.',
        contractLimit: 'Contractlimiet',
        dailyLossLimit: 'Limiet voor dagverlies',
        drawdown: 'Drawdown',
        drawdownValue: '{amount} {kind}',
        micros: '{count} micro’s',
        minimumPayout: 'Kleinste payout',
        minis: '{count} mini’s',
        no: 'Nee',
        notModeled: 'De liveregels van dit plan zijn niet bekend.',
        ofCushion: '{share} van de buffer',
        payoutShare: 'Jouw deel van een payout',
        pending: 'Vul een livesaldo in om de liveregels te zien.',
        requiresLock: 'Pas een payout als de drawdown vaststaat',
        riskPerTrade: 'Risico per trade',
        yes: 'Ja',
    },
    locked: 'Verschuift niet meer',
    moneyOnly: {
        detail: 'De regels van dit account zijn hier niet bekend, dus er is geen advies. Payouts en kosten tellen wel mee.',
        title: 'Je houdt alleen het geld bij',
    },
    nearLimit: 'Nog maar {amount} voordat je dit account verliest',
    noFirmAccount:
        'Er is geen account van deze firm gevonden, dus het aantal payouts is onbekend.',
    notLocked: 'Schuift nog mee omhoog met je saldo',
    notSaved: 'Niet opgeslagen',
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
            'unreadable-rules':
                'Je eigen limieten voor dit account zijn niet te lezen.',
        },
    },
    planRules: {
        checkedOn: 'Gecontroleerd bij de firm op {date}.',
        current: '{title}, geldt nu',
        eval: 'Eval',
        funded: 'Funded',
        name: '{firm} {plan}',
        openItems:
            '{count, plural, one {{count, number} punt is niet zeker} other {{count, number} punten zijn niet zeker}}',
        optionsTaken: 'Extra opties',
        unavailable:
            'De regels zijn niet te tonen, omdat het plan niet is gevonden.',
        unknown:
            'De regels van dit account zijn niet bekend. Kies een plan om ze te zien.',
    },
    refreshFailed: 'Het account kon niet worden vernieuwd',
    replacement: {
        measuredLag:
            'Dagen tot een nieuw account op dit plan: {days} (uit {n})',
        missing: 'Dit account vervangt een account dat niet meer bestaat.',
        rebuyLagFailed:
            '{reason} Verbeter de datum die bij de meldingen op “Prop-accounts” staat.',
        replacedBy: 'Vervangen door <accounts></accounts>',
        replaces: 'Vervangt <account>{name}</account>',
    },
    roomNotKnown:
        'De liveregels van dit plan zijn niet bekend, dus de limiet is niet bekend.',
    rulebookConsequence: 'Je buffer staat er pas als je regelboek geladen is.',
    section: {
        alerts: 'Meldingen',
        events: 'Gebeurtenissen',
        fees: 'Kosten',
        livePreview: 'Als je live gaat',
        liveRules: 'Liveregels',
        payouts: 'Payouts',
        planRules: 'Planregels',
        replacement: 'Vervangen accounts',
        simulate: 'Dit plan vanaf dag één',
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
            'De simulator begint met een nieuw account, niet met je huidige saldo.',
        lag: '{days} handelsdagen tot een nieuw account, uit {samples} van jezelf.',
        rulebookFailed: 'Je regelboek kon niet worden geladen: {reason}',
        withMeasuredLag: 'Openen met je eigen wachtdagen',
    },
    snapshotForm: {
        add: 'Saldo toevoegen',
        added: 'Saldo van {date} toegevoegd.',
        carriedOver:
            'De al ingevulde cijfers komen van je saldo van {date}. Wijzig wat nu anders is.',
        edit: 'Saldo bewerken',
        save: 'Opslaan',
        saved: 'Saldo van {date} opgeslagen.',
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
    tab: {
        balances: 'Saldo’s',
        log: 'Logboek',
        money: 'Geld',
        outlook: 'Vooruitzicht',
        rules: 'Regels',
        today: 'Vandaag',
    },
    unlistedFirm:
        'Tot je eigen firms geladen zijn, staat deze als “Andere firm”.',
    upgrade: {
        balancesFirst:
            'Verwijder eerst de saldo’s van dit account; een plan vraagt er andere gegevens bij.',
        change: 'Dit wijzigt {change}.',
        confirm: 'Ja, wijzig dit',
        done: '{account} heeft nu een plan.',
        intro: 'Kies een plan om advies te krijgen. Kosten, payouts en gebeurtenissen blijven staan.',
        submit: 'Plan kiezen',
        title: 'Kies een plan',
    },
    valueStrip: 'Je account nu',
};
