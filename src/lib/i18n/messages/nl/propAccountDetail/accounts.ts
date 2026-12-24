import { type accountDetailAccountsMessages } from '~/lib/i18n/messages/en/propAccountDetail/accounts';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailAccountsMessages: Translated<
    typeof accountDetailAccountsMessages
> = {
    actions: {
        archive: 'Archiveren',
        archiveDescription:
            'Het verdwijnt uit de accountlijst tot je gearchiveerde accounts toont, en de geschiedenis blijft in je totalen. Je kunt het altijd terugzetten.',
        archiveNamed: '{account} archiveren',
        archiveTitle: '“{account}” archiveren?',
        deleteDescription:
            'Dit verwijdert het account definitief, met alle saldo’s, payouts, kosten, gebeurtenissen en sizingbeslissingen. Archiveer het liever om de geschiedenis in je totalen te houden.',
        deleteNamed: '{account} verwijderen',
        deleteTitle: '“{account}” verwijderen?',
        open: 'Openen',
        restore: 'Terugzetten',
        restoreNamed: '{account} terugzetten',
    },
    archived: 'Gearchiveerd',
    asOf: 'per {date}',
    balancesFailed: 'De saldo’s konden niet worden geladen',
    column: {
        account: 'Account',
        balance: 'Saldo',
        copyGroup: 'Copy group',
        cushion: 'Cushion',
        expectedPayouts: 'Verwachte payouts',
        firmAndPlan: 'Firm en plan',
        nextAction: 'Volgende actie',
        nextPayout: 'Volgende payout',
        stage: 'Fase',
        status: 'Status',
    },
    copyGroup: {
        archivedMember: 'gearchiveerd',
        memberStatus: {
            busted: 'verloren',
            closed: 'gesloten',
            concluded: 'afgerond',
            suspended: 'opgeschort',
        },
        noActiveMembers: 'Geen actieve leden',
    },
    copyGroupsFailed: 'Je copy groups konden niet worden geladen',
    cushionNotLoaded:
        'De cushion wordt getoond zodra je payouts, gebeurtenissen en regelboek zijn geladen.',
    empty: {
        action: 'Je eerste account toevoegen',
        description:
            'Voeg een account toe om het saldo, de fase en de payouts bij te houden.',
        title: 'Nog geen accounts',
    },
    filter: {
        all: {
            copyGroups: 'Alle copy groups',
            firms: 'Alle firms',
            stages: 'Alle fases',
            statuses: 'Alle statussen',
            tags: 'Alle tags',
        },
        copyGroup: 'Copy group',
        firm: 'Firm',
        search: 'Accounts zoeken',
        showArchived: 'Gearchiveerde accounts tonen',
        stage: 'Fase',
        status: 'Status',
        tag: 'Tag',
        toolbar: 'Accountfilters',
    },
    ledgerOnly: 'Alleen kasboek',
    loadedConsequence: 'De tabel toont de laatst geladen accounts.',
    loading: 'Je accounts laden',
    noBalance:
        'Voor dit account is nog geen snapshot van het saldo vastgelegd.',
    noCopyGroup: 'Geen',
    noMatch: {
        description: 'Geen account past bij deze filters.',
        title: 'Niets om te tonen',
    },
    noNextPayout: 'Geen',
    notValued: 'Niet gewaardeerd',
    readOnly: {
        archivedCushion:
            'Een gearchiveerd account wordt niet gereconstrueerd, dus de cushion wordt niet berekend.',
        badge: '{issue}. Alleen-lezen.',
        closing:
            'Zolang het alleen-lezen is, kun je het account hier niet bewerken en krijgt het geen sizingadvies. Bij archiveren blijven de payouts en kosten in je totalen; bij verwijderen verdwijnen de saldo’s, payouts, kosten en gebeurtenissen voorgoed.',
        corruptPersonalRules:
            'De opgeslagen limieten kunnen niet worden gelezen, en ze tonen alsof ze niet zijn ingesteld zou regels van jou verbergen. {repair}.',
        corruptTags:
            'De opgeslagen tags van dit account kunnen niet worden gelezen, dus er worden geen tags getoond. Als je het account met minstens één tag opslaat, worden ze vervangen.',
        issue: '{issue}. {explanation}',
        plan: {
            'account-size-mismatch':
                'De opgeslagen accountgrootte klopt niet met de grootte van het plan, dus de planregels kunnen niet veilig worden toegepast. {repair}, of archiveer het en voeg het opnieuw toe als nieuw account met de accountgrootte van het plan.',
            'corrupt-opt-ins':
                'De opgeslagen keuzes voor de funded reset en de vroege opname kunnen niet worden gelezen, en ernaar raden kan de planregels veranderen. {repair}, of archiveer het en voeg het opnieuw toe als nieuw account met de juiste opties.',
            'opt-in-not-offered':
                'Het plan biedt een optie niet aan die dit account wel heeft gekozen (mogelijk is de firm ermee gestopt), dus de regels met die optie zijn niet bekend. {repair}, of archiveer het en voeg het opnieuw toe als nieuw account zonder die optie.',
            'unknown-firm': 'Deze firm wordt niet meer gemodelleerd.',
            'unknown-plan-serial': 'Dit plan wordt niet meer gemodelleerd.',
        },
        title: 'Alleen-lezen account: {account}',
    },
    refreshFailed: 'De accounts konden niet worden vernieuwd',
    sort: {
        ascending: 'Oplopend gesorteerd, wissel naar aflopend',
        by: 'Sorteren op',
        descending: 'Aflopend gesorteerd, wissel naar oplopend',
        key: {
            cushion: 'Cushion',
            'expected-value': 'Verwachte payouts',
            label: 'Label',
            readiness: 'Payoutgereedheid',
        },
        readinessPending:
            'De payoutgereedheid is nog niet berekend, dus er wordt op label gesorteerd.',
    },
    title: 'Accounts',
    toast: {
        archived: '{account} gearchiveerd',
        deleted: '{account} verwijderd',
        restored: '{account} teruggezet',
    },
    unlistedFirmConsequence:
        'Accounts bij een firm die je zelf hebt toegevoegd tonen die als "Firm niet in de lijst" tot je firms zijn geladen.',
};
