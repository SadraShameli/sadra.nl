import { type importPageMessages } from '~/lib/i18n/messages/en/propAccountPages/import';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchImportPageMessages: Translated<typeof importPageMessages> = {
    accountsRefreshConsequence:
        'De namen worden met een eerdere lijst gecontroleerd. Probeer het opnieuw als je een account hebt gewijzigd.',
    accountsRefreshFailed: 'Je accounts konden niet worden vernieuwd',
    button: {
        accounts:
            '{count, plural, one {{rows} account importeren} other {{rows} accounts importeren}}',
        snapshots:
            '{count, plural, one {{rows} saldo importeren} other {{rows} saldo’s importeren}}',
    },
    columnsLabel: 'Kolommen',
    consequence: {
        accounts: 'Je kunt importeren zodra je accounts geladen zijn.',
        firms: 'Je kunt importeren zodra je firms geladen zijn.',
        snapshots: 'Je kunt importeren zodra je saldo’s geladen zijn.',
    },
    csvText: 'CSV-tekst',
    file: {
        choose: 'CSV kiezen',
        clear: 'Bestand verwijderen',
        loaded: 'Bestand geladen',
        notLoaded: 'Het bestand is niet geladen',
        unreadable: 'Het bestand {name} kon niet worden gelezen',
        upload: {
            accounts: 'Upload een CSV-bestand met accounts',
            snapshots: 'Upload een CSV-bestand met saldo’s',
        },
    },
    fixIssues:
        'Verbeter eerst elke rij. Alle rijen worden geïmporteerd, of geen enkele.',
    heading: {
        accounts: 'Accounts importeren',
        snapshots: 'Saldo’s importeren',
    },
    hint: {
        accountLabel: 'De naam van een actief account.',
        accountSize: 'Hele dollars, bijvoorbeeld 50000.',
        cumulativePayout: 'Wat je hebt ontvangen na de winstverdeling. {money}',
        dashboardConvention: '{values}. Leeg betekent {default}.',
        dashboardFloor: 'Het laagste saldo dat je firm toestaat. {money}',
        date: 'Bijvoorbeeld 2026-12-24.',
        externalAlias:
            'De naam die je firm voor het account gebruikt. Vul nooit een wachtwoord in.',
        firm: 'Een van: {firms}. Bij {ledgerOnly} mag het ook een van je eigen firms zijn.',
        firmBalance: 'Zoals je firm het toont. {money}',
        freeText: 'Vrije tekst.',
        fundedReset: 'yes of no; alleen bij plannen met een funded reset.',
        highestEodBalance:
            'Het hoogste saldo aan het einde van een dag. {money}',
        label: 'Je eigen naam voor het account, anders dan je andere accounts.',
        liveStartBalance: 'Voor live accounts. {money}',
        maxTradesPerDay: 'Optioneel. Je eigen limiet op trades per dag.',
        money: 'Een bedrag zoals 1234.56.',
        offeredFlag: 'yes of no; alleen bij plannen die dit bieden.',
        payoutRequestOverride: 'Optioneel. Je eigen bedrag per payout.',
        personalCap: 'Optioneel. Je eigen limiet, strenger dan het plan.',
        plan: 'De code uit de lijst met plannen hieronder. Bij {ledgerOnly} de naam die je firm gebruikt.',
        retainedCushion: 'Optioneel. De buffer die je in het account houdt.',
        round: 'De naam van een open ronde, of leeg.',
        stage: '{stages}.',
        tags: 'Met komma’s ertussen en aanhalingstekens om de cel.',
        tracking:
            '{values}. Leeg betekent {modeled}. Bij {ledgerOnly} houd je alleen het geld bij.',
        wholeNumber: 'Een heel getal.',
    },
    imported: {
        accounts:
            '{count, plural, one {{rows} account} other {{rows} accounts}} geïmporteerd.',
        snapshots:
            '{count, plural, one {{rows} saldo} other {{rows} saldo’s}} geïmporteerd.',
    },
    lead: 'Voeg in één keer veel accounts of saldo’s toe uit een CSV-bestand.',
    metaDescription:
        'Voeg in één keer veel accounts of saldo’s toe uit een CSV-bestand.',
    metaTitle: 'Importeren',
    nothingImported: 'Er is niets geïmporteerd',
    notImportable: 'Deze CSV kan niet worden geïmporteerd',
    placeholder: {
        accounts: 'Plak hier je accounts, met de kolomnamen bovenaan',
        snapshots: 'Plak hier je saldo’s, met de kolomnamen bovenaan',
    },
    plans: {
        button: 'Codes van de plannen',
        none: 'Geen',
        optIns: 'Extra opties',
        plan: 'Plan',
        title: 'Codes voor de kolom “plan”',
    },
    preview: {
        check: 'Controle',
        columnIssue: '{column}: {problem}',
        readReady: '{rows} rijen gelezen, allemaal klaar om te importeren.',
        readWithIssues:
            '{rows} rijen gelezen; {affected} met in totaal {count, plural, one {één probleem} other {{issues} problemen}}.',
        ready: 'Klaar',
        row: 'Rij',
        rowIssue: 'De rij {problem}',
        warning: 'Controleer {issue}',
        warnings:
            '{count, plural, one {{rows} rij heeft een opmerking} other {{rows} rijen hebben een opmerking}}. Bekijk die voordat je importeert.',
    },
    required: 'Verplicht',
    snapshotCheck: {
        olderSnapshots:
            'Oudere saldo’s van het account worden gecontroleerd als je importeert.',
        rows: 'Elke rij wordt gecontroleerd voordat er iets wordt opgeslagen.',
        stages: 'De fase van een account op een datum kan bij het importeren nog veranderen.',
        summary: 'Als één rij niet klopt, wordt er niets opgeslagen.',
        title: 'Wat wordt gecontroleerd',
    },
    snapshotsLoadFailed: 'Je saldo’s konden niet worden geladen',
    tab: {
        accounts: 'Accounts',
        snapshots: 'Saldo’s',
    },
    textHint: 'De eerste rij bevat de kolomnamen. Hoogstens {rows} rijen.',
    title: 'Importeren',
};
