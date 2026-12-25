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
    column: {
        account: 'Account',
        asOf: 'Datum',
        balance: 'Saldo',
        firm: 'Firm',
        label: 'Naam',
        plan: 'Plan',
        stage: 'Fase',
    },
    columns: {
        description:
            'De eerste regel van je bestand bevat deze namen, in elke volgorde. Daaronder hoogstens {rows} regels.',
        example: 'Voorbeeld downloaden',
        exampleFile: {
            accounts: 'accounts-voorbeeld.csv',
            snapshots: 'saldos-voorbeeld.csv',
        },
        fill: 'Wat je invult',
        hideOptional: 'Optionele kolommen verbergen',
        name: 'Kolom',
        showOptional:
            '{count, plural, one {{count, number} optionele kolom tonen} other {{count, number} optionele kolommen tonen}}',
        title: 'Kolommen van het bestand',
    },
    consequence: {
        accounts: 'Je kunt importeren zodra je accounts geladen zijn.',
        firms: 'Je kunt importeren zodra je firms geladen zijn.',
        snapshots: 'Je kunt importeren zodra je saldo’s geladen zijn.',
    },
    csvText: 'Of plak de tekst van het bestand',
    file: {
        choose: 'Kies een CSV-bestand',
        clear: 'Leegmaken',
        notLoaded: 'Het bestand is niet geladen',
        unreadable: 'Het bestand {name} kon niet worden gelezen',
        upload: {
            accounts: 'Upload een CSV-bestand met accounts',
            snapshots: 'Upload een CSV-bestand met saldo’s',
        },
    },
    fixIssues:
        'Verbeter eerst elke regel. Alle regels worden geïmporteerd, of geen enkele.',
    heading: {
        accounts: 'CSV met accounts',
        snapshots: 'CSV met saldo’s',
    },
    hint: {
        accountLabel: 'De naam van een actief account.',
        accountSize: 'Hele dollars, bijvoorbeeld 50000.',
        cumulativePayout: 'Wat je hebt ontvangen na de winstverdeling. {money}',
        dashboardConvention: '{values}. Leeg betekent {default}.',
        dashboardFloor: 'Het laagste saldo dat je firm toestaat. {money}',
        date: 'JJJJ-MM-DD, bijvoorbeeld 2026-12-24.',
        externalAlias:
            'De naam die je firm voor het account gebruikt. Vul nooit een wachtwoord in.',
        firm: 'De naam of de code: {firms}. Bij {ledgerOnly} mag het ook een van je eigen firms zijn.',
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
        plan: 'De code of de naam, zie “Plancodes”. Bij {ledgerOnly} de naam die je firm gebruikt.',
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
    nothingImported: 'Er is niets geïmporteerd',
    notImportable: 'Deze CSV kan niet worden geïmporteerd',
    placeholder: {
        accounts: 'label,firm,plan,accountSize,stage,purchasedOn',
        snapshots: 'account,asOf,balance',
    },
    plans: {
        button: 'Plancodes',
        code: 'Code voor de kolom plan',
        copied: '{code} gekopieerd.',
        copy: '{code} kopiëren',
        copyFailed: 'De code kon niet worden gekopieerd.',
        firm: 'Firm',
        optIns: 'Extra: {options}',
        plan: 'Plan',
        title: 'Plancodes',
    },
    preview: {
        check: 'Controle',
        columnIssue: '{column}: {problem}',
        line: 'Regel',
        lineIssue: 'Deze regel {problem}',
        lineNumber: 'Regel {line}',
        readReady:
            '{rows, plural, one {{rows, number} account gelezen, klaar om te importeren.} other {{rows, number} accounts gelezen, allemaal klaar om te importeren.}}',
        readReadyBalances:
            '{rows, plural, one {{rows, number} saldo gelezen, klaar om te importeren.} other {{rows, number} saldo’s gelezen, allemaal klaar om te importeren.}}',
        readWithIssues:
            '{rows, plural, one {{rows, number} regel} other {{rows, number} regels}} gelezen; {affected, plural, one {{affected, number} regel klopt} other {{affected, number} regels kloppen}} nog niet.',
        ready: 'Klaar',
        warning: 'Controleer {issue}',
        warnings:
            '{count, plural, one {{rows} regel heeft een opmerking} other {{rows} regels hebben een opmerking}}. Bekijk die voordat je importeert.',
    },
    snapshotCheck: {
        olderSnapshots:
            'Oudere saldo’s van het account worden gecontroleerd als je importeert.',
        stages: 'De fase van een account op een datum kan bij het importeren nog veranderen.',
    },
    snapshotsLoadFailed: 'Je saldo’s konden niet worden geladen',
    submit: {
        accounts: 'Accounts importeren',
        snapshots: 'Saldo’s importeren',
    },
    tab: {
        accounts: 'Accounts',
        snapshots: 'Saldo’s',
    },
};
