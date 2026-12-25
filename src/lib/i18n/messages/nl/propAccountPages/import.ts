import { type importPageMessages } from '~/lib/i18n/messages/en/propAccountPages/import';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchImportPageMessages: Translated<typeof importPageMessages> = {
    accountColumn: {
        accountSize: 'Accountgrootte',
        dailyLossLimit: 'Limiet voor dagverlies',
        dailyProfitCap: 'Winst om te stoppen',
        dashboardConvention: 'Hoe je firm het saldo toont',
        externalAlias: 'Naam bij de firm',
        firm: 'Firm',
        firstFundedTradeOn: 'Eerste funded trade',
        fundedOn: 'Funded sinds',
        fundedReset: 'Funded reset',
        label: 'Naam',
        liveStartBalance: 'Livesaldo aan het begin',
        maxRiskPerTrade: 'Risico per trade, hoogstens',
        maxTradesPerDay: 'Trades per dag',
        notes: 'Notities',
        oneTimeEarlyWithdrawal: 'Eén vroege opname',
        payoutRequestOverride: 'Bedrag per payout',
        plan: 'Plan',
        purchasedOn: 'Gekocht op',
        retainedCushion: 'Buffer die je houdt',
        round: 'Ronde',
        stage: 'Fase',
        tags: 'Tags',
        tracking: 'Wat je bijhoudt',
    },
    accountsRefreshConsequence:
        'De namen worden met een eerdere lijst gecontroleerd. Probeer het opnieuw als je een account hebt gewijzigd.',
    accountsRefreshFailed: 'Je accounts konden niet worden vernieuwd',
    balanceColumn: {
        account: 'Account',
        asOf: 'Datum',
        balance: 'Saldo',
        balanceAtLastPayout: 'Saldo bij de laatste payout',
        cumulativePayout: 'Totaal aan payouts',
        cycleBestDayProfit: 'Beste dag sinds de laatste payout',
        dashboardFloor: 'Drawdownlimiet',
        evalBestDayProfit: 'Beste dag in de eval',
        floorAtLastPayout: 'Drawdownlimiet bij de laatste payout',
        highestEodBalance: 'Hoogste saldo aan het einde van een dag',
        highestIntradayBalance: 'Hoogste saldo tijdens een dag',
        lastPayoutOn: 'Laatste payout op',
        lastTradedOn: 'Laatst gehandeld op',
        payoutsTaken: 'Aantal payouts',
        qualifyingDaysSinceLastPayout: 'Geldige dagen sinds de laatste payout',
        tradingDays: 'Handelsdagen',
    },
    button: {
        accounts:
            '{count, plural, one {{rows} account importeren} other {{rows} accounts importeren}}',
        snapshots:
            '{count, plural, one {{rows} saldo importeren} other {{rows} saldo’s importeren}}',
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
        rounds: 'Je kunt importeren zodra je rondes geladen zijn.',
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
        date: 'JJJJ-MM-DD, zoals 2026-12-24.',
        externalAlias:
            'De naam die je firm voor het account gebruikt. Vul nooit een wachtwoord in.',
        firm: '{firms}. Staat je firm er niet bij, gebruik dan de naam van je eigen firm en zie de kolom tracking.',
        firmBalance: 'Zoals je firm het toont. {money}',
        freeText: 'Vrije tekst.',
        fundedReset: 'yes of no; alleen bij plannen met een funded reset.',
        highestEodBalance:
            'Het hoogste saldo aan het einde van een dag. {money}',
        label: 'Je eigen naam voor het account, anders dan je andere accounts.',
        liveStartBalance: 'Voor live accounts. {money}',
        maxTradesPerDay: 'Je eigen limiet.',
        money: 'Een bedrag zoals 1234.56.',
        offeredFlag: 'yes of no; alleen bij plannen die dit bieden.',
        payoutRequestOverride: 'Je eigen bedrag in dollars.',
        personalCap: 'Je eigen limiet in dollars, strenger dan het plan.',
        plan: 'De naam of de code uit “Plancodes”, zoals Rapid.',
        retainedCushion: 'Wat je in het account laat staan, in dollars.',
        round: 'De naam van een open ronde, of leeg.',
        stage: '{stages}.',
        tags: 'Met komma’s ertussen en aanhalingstekens om de cel.',
        tracking:
            '{values}. Leeg betekent {modeled}. Gebruik {ledgerOnly} voor een firm of plan dat niet in de lijst staat: je houdt dan alleen het geld bij.',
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
        search: 'Plannen zoeken',
        title: 'Plancodes',
    },
    preview: {
        check: 'Controle',
        checking: 'De regels worden gecontroleerd…',
        columnIssue: '{column}: {problem}',
        line: 'Regel',
        lineNumber: 'Regel {line}',
        readReady:
            '{rows, plural, one {{rows, number} account gelezen, klaar om te importeren.} other {{rows, number} accounts gelezen, allemaal klaar om te importeren.}}',
        readReadyBalances:
            '{rows, plural, one {{rows, number} saldo gelezen, klaar om te importeren.} other {{rows, number} saldo’s gelezen, allemaal klaar om te importeren.}}',
        readWithIssues:
            '{rows, plural, one {{rows, number} regel} other {{rows, number} regels}} gelezen; {affected, plural, one {{affected, number} regel klopt} other {{affected, number} regels kloppen}} nog niet.',
        ready: 'Klaar',
        warnings:
            '{count, plural, one {{rows} regel heeft een opmerking} other {{rows} regels hebben een opmerking}}. Bekijk die voordat je importeert.',
    },
    roundsLoadFailed: 'Je rondes konden niet worden geladen',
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
