import { type importPageMessages } from '~/lib/i18n/messages/en/propAccountPages/import';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchImportPageMessages: Translated<typeof importPageMessages> = {
    accountsRefreshConsequence:
        'Labels worden gecontroleerd met de lijst die eerder is geladen, en die kan verouderd zijn. Probeer het opnieuw voordat je importeert als je sindsdien een account hebt gewijzigd.',
    accountsRefreshFailed: 'De lijst met accounts kon niet worden vernieuwd',
    button: {
        accounts:
            '{count, plural, one {{rows} account importeren} other {{rows} accounts importeren}}',
        snapshots:
            '{count, plural, one {{rows} snapshot importeren} other {{rows} snapshots importeren}}',
    },
    columnsLabel: 'Kolommen en notatie',
    consequence: {
        accounts:
            'Importeren heeft ze nodig om labels te controleren en is daarom gepauzeerd.',
        firms: 'Accounts importeren heeft ze nodig om de namen van firms te controleren en is daarom gepauzeerd.',
        snapshots:
            'Snapshots importeren heeft ze nodig om geen tweede snapshot voor hetzelfde account en dezelfde datum op te slaan en is daarom gepauzeerd.',
    },
    csvText: 'CSV-tekst',
    file: {
        choose: 'CSV kiezen',
        clear: 'Wissen',
        loaded: 'Bestand geladen',
        notLoaded: 'Het bestand is niet geladen',
        unreadable: 'Het bestand {name} kon niet worden gelezen',
        upload: {
            accounts: 'Upload een CSV-bestand met accounts',
            snapshots: 'Upload een CSV-bestand met snapshots',
        },
    },
    fixIssues:
        'Los eerst elk probleem op; een import slaat alle rijen op of geen enkele.',
    heading: {
        accounts: 'Accounts importeren',
        snapshots: 'Snapshots importeren',
    },
    hint: {
        accountLabel: 'Het label van een actief account.',
        accountSize: 'Hele dollars, bijvoorbeeld 50000.',
        cumulativePayout: 'Wat je hebt ontvangen na de winstverdeling. {money}',
        dashboardConvention: '{values}; leeg betekent {default}.',
        dashboardFloor: 'Het maximale verliesniveau op het dashboard. {money}',
        date: 'Datum in de vorm YYYY-MM-DD.',
        externalAlias:
            'De accountnaam die de firm toont. Plak nooit een wachtwoord of inlognaam.',
        firm: 'Een van: {firms}. Op een rij met {ledgerOnly} mag het ook de naam van een van je eigen firms zijn.',
        firmBalance: 'Zoals het dashboard van de firm het toont. {money}',
        freeText: 'Vrije tekst.',
        fundedReset: 'yes of no; alleen bij plannen met een funded reset.',
        highestEodBalance:
            'Het hoogste saldo aan het einde van een dag tot nu toe. {money}',
        label: 'Jouw naam voor het account, uniek onder je actieve accounts.',
        liveStartBalance: 'Voor live accounts. {money}',
        maxTradesPerDay:
            'Optionele persoonlijke limiet op trades per dag, een heel getal.',
        money: 'Dollars zoals 1234.56; een $-teken mag, en een bedrag met scheidingstekens voor duizendtallen moet tussen aanhalingstekens.',
        offeredFlag: 'yes of no; alleen bij plannen die dit bieden.',
        payoutRequestOverride:
            'Optionele persoonlijke payout-aanvraag in dollars; het minimum van het plan blijft gelden.',
        personalCap:
            'Optionele persoonlijke limiet in dollars, strenger dan die van het plan.',
        plan: 'De plancode uit de lijst met plannen hieronder; op een rij met {ledgerOnly} de naam van het plan zoals de firm die toont.',
        retainedCushion: 'Optionele persoonlijke behouden cushion in dollars.',
        round: 'Het label van een van je open rondes; laat leeg voor geen ronde.',
        stage: '{stages}.',
        tags: 'Gescheiden door komma’s; zet de cel tussen aanhalingstekens als er een komma in staat.',
        tracking:
            '{values}; leeg betekent {modeled}. Een account met {ledgerOnly} accepteert elke firm, grootte en plannaam, telt mee in je cash- en firmcijfers en wordt nooit door de engine gewaardeerd.',
        wholeNumber: 'Een heel getal.',
    },
    imported: {
        accounts:
            '{count, plural, one {{rows} account} other {{rows} accounts}} geïmporteerd',
        snapshots:
            '{count, plural, one {{rows} snapshot} other {{rows} snapshots}} geïmporteerd',
    },
    lead: 'Plak of upload een CSV met accounts of snapshots van je saldo. Elke rij wordt gecontroleerd voordat er iets wordt opgeslagen, en er wordt niets opgeslagen zolang een rij een probleem heeft.',
    loadingAccounts: 'Je accounts worden geladen',
    loadingFirms: 'Je firms worden geladen',
    loadingSnapshots: 'Je laatste snapshots worden geladen',
    metaDescription:
        'Importeer accounts en saldosnapshots van prop firms uit een CSV.',
    metaTitle: 'Accounts importeren',
    nothingImported: 'Er is niets geïmporteerd',
    notImportable: 'Deze CSV kan niet worden geïmporteerd',
    placeholder: {
        accounts: 'Plak hier de CSV met accounts, met de kopregel bovenaan',
        snapshots: 'Plak hier de CSV met snapshots, met de kopregel bovenaan',
    },
    plans: {
        button: 'Plancodes',
        none: 'Geen',
        optIns: 'Beschikbare opties',
        plan: 'Plan',
        title: 'Plancodes voor de kolom plan',
    },
    preview: {
        check: 'Controle',
        columnIssue: '{column}: {problem}',
        readReady: '{rows} rijen gelezen; elke rij is klaar om te importeren.',
        readWithIssues:
            '{rows} rijen gelezen; {affected} met in totaal {count, plural, one {één probleem} other {{issues} problemen}}.',
        ready: 'Klaar',
        row: 'Rij',
        rowIssue: 'De rij {problem}',
        warning: 'Controleer {issue}',
        warnings:
            '{count, plural, one {{rows} rij die klaar is heeft een waarschuwing} other {{rows} rijen die klaar zijn hebben waarschuwingen}} om te bekijken voordat je importeert.',
    },
    required: 'verplicht',
    snapshotCheck: {
        olderSnapshots:
            'De import controleert ook de velden die elk plan in die fase nodig heeft en of er een oudere opgeslagen snapshot in de weg zit.',
        rows: 'Elke rij wordt gecontroleerd op notatie, bereik, dubbele rijen in het bestand, een botsing met de laatst opgeslagen snapshot van het account, en of de saldo’s passen bij het plan, de fase en de dashboardweergave van het account, net als in het accountformulier. Een saldo ver boven de accountgrootte is alleen een waarschuwing.',
        stages: 'Het voorbeeld leidt de fase op elke datum alleen af uit de aankoopdatum en de funded datum, terwijl de import de vastgelegde gebeurtenissen gebruikt. Rond een vastgelegde geslaagde evaluatie of overgang naar live kunnen de twee dus verschillen.',
        summary: 'De import slaat niets op als er ook maar één rij mislukt.',
        title: 'Wat het voorbeeld controleert',
    },
    snapshotsLoadFailed: 'De opgeslagen snapshots konden niet worden geladen',
    tab: {
        accounts: 'Accounts',
        snapshots: 'Snapshots',
    },
    textHint:
        'Gescheiden door komma’s of tabs, met de kopregel bovenaan. Maximaal {rows} rijen en 256 KB. De rijnummers hieronder tellen de kopregel als rij 1.',
    title: 'Importeren',
};
