import { type accountDetailAccountsMessages } from '~/lib/i18n/messages/en/propAccountDetail/accounts';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailAccountsMessages: Translated<
    typeof accountDetailAccountsMessages
> = {
    actions: {
        archive: 'Archiveren',
        archiveDescription:
            'Het verdwijnt uit de lijst, maar de geschiedenis blijft in je totalen. Je kunt het terugzetten.',
        archiveNamed: '{account} archiveren',
        archiveTitle: '“{account}” archiveren?',
        deleteDescription:
            'Het account en alles wat erin zit wordt definitief verwijderd. Archiveer het om het in je totalen te houden.',
        deleteNamed: '{account} verwijderen',
        deleteTitle: '“{account}” verwijderen?',
        open: 'Openen',
        restore: 'Terugzetten',
        restoreNamed: '{account} terugzetten',
    },
    archived: 'Gearchiveerd',
    asOf: 'Op {date}',
    balancesFailed: 'Je saldo’s konden niet worden geladen',
    column: {
        account: 'Account',
        balance: 'Saldo',
        copyGroup: 'Copy group',
        cushion: 'Buffer',
        expectedPayouts: 'Verwachte payouts',
        firmAndPlan: 'Firm en plan',
        nextAction: 'Volgende actie',
        nextPayout: 'Volgende payout',
        stage: 'Fase',
        status: 'Status',
    },
    copyGroup: {
        archivedMember: 'Gearchiveerd',
        memberStatus: {
            busted: 'Verloren',
            closed: 'Gesloten',
            concluded: 'Afgerond',
            suspended: 'Opgeschort',
        },
        noActiveMembers: 'Geen actieve accounts',
    },
    copyGroupsFailed: 'Je copy groups konden niet worden geladen',
    cushionNotLoaded: 'Verschijnt zodra alles geladen is.',
    empty: {
        description:
            'Voeg een account toe om het saldo en de payouts bij te houden.',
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
    },
    ledgerOnly: 'Alleen geld',
    loadedConsequence: 'Je ziet de laatst geladen accounts.',
    noBalance: 'Dit account heeft nog geen saldo.',
    noCopyGroup: 'Geen',
    noMatch: {
        description: 'Geen account past bij deze filters.',
        title: 'Geen accounts gevonden',
    },
    noNextPayout: 'Geen',
    notValued: 'Niet berekend',
    readOnly: {
        archivedCushion: 'Niet berekend voor gearchiveerde accounts.',
        badge: '{issue}. Alleen bekijken.',
        closing:
            'Je kunt het nu niet bewerken en het krijgt geen advies. Als je het archiveert, blijft het geld in je totalen.',
        corruptPersonalRules: 'Je eigen limieten zijn niet te lezen. {repair}.',
        corruptTags:
            'De tags zijn niet te lezen. Sla het account op met nieuwe tags om het te herstellen.',
        issue: '{issue}. {explanation}',
        plan: {
            'account-size-mismatch':
                'De grootte past niet bij het plan. {repair}, of archiveer het en voeg het opnieuw toe.',
            'corrupt-opt-ins':
                'De extra opties van het plan zijn niet te lezen. {repair}, of archiveer het en voeg het opnieuw toe.',
            'opt-in-not-offered':
                'Het plan heeft een optie niet meer die je koos. {repair}, of archiveer het en voeg het opnieuw toe.',
            'unknown-firm': 'Deze firm is hier niet meer bekend.',
            'unknown-plan-serial': 'Dit plan is hier niet meer bekend.',
        },
        title: 'Alleen bekijken: {account}',
    },
    refreshFailed: 'Je accounts konden niet worden vernieuwd',
    title: 'Accounts',
    toast: {
        archived: '{account} gearchiveerd.',
        deleted: '{account} verwijderd.',
        restored: '{account} teruggezet.',
    },
    unlistedFirmConsequence:
        'Tot je eigen firms geladen zijn, staan ze als “Andere firm”.',
};
