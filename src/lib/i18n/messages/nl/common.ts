import { type commonMessages } from '~/lib/i18n/messages/en/common';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchCommonMessages: Translated<typeof commonMessages> = {
    actions: {
        backToHome: 'Naar de homepage',
        cancel: 'Annuleren',
        close: 'Sluiten',
        delete: 'Verwijderen',
        edit: 'Bewerken',
        next: 'Volgende',
        previous: 'Vorige',
        saving: 'Opslaan…',
        tryAgain: 'Opnieuw proberen',
    },
    breadcrumb: {
        label: 'Kruimelpad',
        more: 'Meer',
    },
    builtInProgram: {
        fiveThreeOne: '5/3/1 BBB',
        gzclp: 'GZCLP',
        pushPullLegs: 'Push Pull Legs (6 dagen)',
        startingStrength: 'Starting Strength',
        strongLifts: 'StrongLifts 5×5',
        upperLower: 'Boven- en onderlichaam (4 dagen)',
    },
    carousel: {
        next: 'Volgende dia',
        previous: 'Vorige dia',
        role: 'carrousel',
        slide: 'dia',
    },
    colorMode: {
        toggle: 'Wisselen tussen licht en donker',
    },
    command: {
        description: 'Doorzoek de opdrachten en kies er een.',
        title: 'Opdrachtenmenu',
    },
    datePicker: {
        isoPlaceholder: '24 dec 2026',
        last7Days: 'Laatste 7 dagen',
        last30Days: 'Laatste 30 dagen',
        lastMonth: 'Vorige maand',
        openCalendar: 'Kalender openen',
        pickDate: 'Kies een datum',
        pickRange: 'Kies een periode',
        quickChoices: 'Snelle keuzes',
        thisMonth: 'Deze maand',
        thisYear: 'Dit jaar',
    },
    defaultedPlan: {
        detail: 'In plaats daarvan worden de standaard {sections} gebruikt. Controleer het plan en sla het op om het te herstellen.',
        sections: {
            knockouts: 'knockoutregels',
            risk: 'risico-instellingen',
            setup: 'setupregels',
            weights: 'gewichten voor de score',
            windows: 'tijdvakken',
        },
        title: 'Een deel van het plan “{name}” kon niet worden gelezen',
    },
    discardChanges: {
        confirm: 'Weggooien',
        description:
            'Wat je in dit venster hebt gewijzigd, is niet opgeslagen.',
        keepEditing: 'Verder bewerken',
        title: 'Wijzigingen weggooien?',
    },
    editor: {
        applyLink: 'Link toepassen',
        blockquote: 'Citaat',
        blockType: 'Bloktype',
        bold: 'Vet',
        bulletList: 'Opsomming',
        code: 'Code',
        codeBlock: 'Codeblok',
        commands: 'Opdrachten',
        content: 'Editor',
        heading1: 'Kop 1',
        heading2: 'Kop 2',
        heading3: 'Kop 3',
        horizontalRule: 'Scheidingslijn',
        italic: 'Cursief',
        link: 'Link',
        linkPlaceholder: 'Plak een link',
        linkUrl: 'URL',
        noResults: 'Geen resultaten',
        orderedList: 'Genummerde lijst',
        paragraph: 'Tekst',
        redo: 'Opnieuw uitvoeren',
        removeLink: 'Link verwijderen',
        strike: 'Doorhalen',
        taskList: 'Takenlijst',
        toolbar: 'Opmaak',
        underline: 'Onderstrepen',
        undo: 'Ongedaan maken',
    },
    emailLink: {
        sent: {
            'account-deletion':
                'Je krijgt een link per mail om je account te verwijderen. Klik erop om door te gaan. De link verloopt over {lifetime}.',
        },
    },
    emptyState: {
        noMatches: 'Geen {noun} gevonden',
        noMatchesHint: 'Probeer een andere zoekopdracht of wis de filters.',
    },
    error: {
        code: 'Fout {code}',
        globalHeading: { before: 'Er ging iets', emphasis: 'mis.' },
        globalLead:
            'De site liep tegen een onverwachte fout aan. Je gegevens zijn veilig. Probeer het opnieuw en kom over een paar minuten terug als het blijft gebeuren.',
        globalTitle: 'Er ging iets mis',
        panelTitle: '{section}: laden mislukt',
        propAccounts: 'Prop-accounts',
        propCalculator: 'Prop-calculator',
        sectionHeading: { before: '{section} kon', emphasis: 'niet laden.' },
        sectionLead:
            'Er ging iets mis bij het laden van {scope, select, panel {dit onderdeel} other {deze pagina}}. Je gegevens zijn veilig. Probeer het opnieuw en herlaad de pagina of kom over een paar minuten terug als het blijft gebeuren.',
    },
    field: {
        optional: '(optioneel)',
    },
    filePicker: {
        choose: 'Bestand kiezen',
        drop: 'of sleep het hierheen',
        rejected: 'Dat bestandstype wordt hier niet geaccepteerd.',
        replace: 'Kies een ander bestand om dit te vervangen',
    },
    info: {
        about: 'Over {title}',
        aboutPanel: 'Over dit paneel',
        aboutPart: 'Over dit onderdeel',
        notPrintedYet:
            'Deze cijfers werden nog berekend toen dit werd afgedrukt.',
    },
    languagePicker: {
        current: 'Taal: {language}',
    },
    listLimit: {
        assessments:
            'Alleen de nieuwste {limit} beoordelingen staan in de lijst.',
        exercises: 'Alleen de eerste {limit} oefeningen staan in de lijst.',
        readings: 'Alleen de nieuwste {limit} metingen worden getoond.',
        recordings: 'Alleen de nieuwste {limit} opnames worden getoond.',
        workouts: 'Alleen de nieuwste {limit} trainingen worden getoond.',
    },
    loadNotice: {
        loadFailed: 'Kan {noun} niet laden.',
        refreshFailed: 'Kan {noun} niet vernieuwen.',
    },
    navigationBlocker: {
        confirm: 'Weggooien',
        description:
            'Wat je op deze pagina hebt gewijzigd, is niet opgeslagen.',
        title: 'Wijzigingen weggooien?',
    },
    notifications: {
        label: 'Meldingen',
    },
    objects: {
        compass: { east: 'O', north: 'N', south: 'Z', west: 'W' },
        exampleEmail: 'jij@voorbeeld.nl',
        yourName: 'Je naam',
    },
    pagination: {
        label: 'paginering',
        morePages: 'Meer pagina’s',
        next: 'Naar de volgende pagina',
        page: 'Pagina {page}',
        previous: 'Naar de vorige pagina',
    },
    passwordField: {
        hide: 'Wachtwoord verbergen',
        show: 'Wachtwoord tonen',
    },
    refreshFailed: {
        account: 'Het account kon niet worden vernieuwd',
        'account events':
            'De accountgebeurtenissen konden niet worden vernieuwd',
        'accounting data': 'De boekhoudgegevens konden niet worden vernieuwd',
        accounts: 'De accounts konden niet worden vernieuwd',
        'account totals':
            'De totalen van je accounts konden niet worden vernieuwd',
        balances: 'De saldo’s konden niet worden vernieuwd',
        'copy groups': 'De copy groups konden niet worden vernieuwd',
        'copy groups data':
            'De gegevens van je copy groups konden niet worden vernieuwd',
        'deposits and withdrawals':
            'De stortingen en opnames konden niet worden vernieuwd',
        fees: 'De kosten konden niet worden vernieuwd',
        'firm list': 'De lijst met firms kon niet worden vernieuwd',
        'firms data': 'De gegevens van je firms konden niet worden vernieuwd',
        'firm statements':
            'De totalen van de firms konden niet worden vernieuwd',
        'journal edge':
            'De resultaten uit je journal konden niet worden vernieuwd',
        ledger: 'Het kasboek kon niet worden vernieuwd',
        'ledger accounts':
            'De grootboekrekeningen konden niet worden vernieuwd',
        mutations: 'De mutaties konden niet worden vernieuwd',
        'next slot data': 'De plannen konden niet worden vernieuwd',
        payouts: 'De payouts konden niet worden vernieuwd',
        'realized figures':
            'De gerealiseerde cijfers konden niet worden vernieuwd',
        'rounds data': 'De gegevens van je rondes konden niet worden vernieuwd',
        rulebook: 'Het regelboek kon niet worden vernieuwd',
        'rule violations': 'De regelovertredingen konden niet worden vernieuwd',
        runs: 'De imports konden niet worden vernieuwd',
        'stored DP solves':
            'De opgeslagen berekeningen konden niet worden vernieuwd',
        'stored snapshots':
            'De opgeslagen saldo’s konden niet worden vernieuwd',
        transactions: 'De transacties konden niet worden vernieuwd',
    },
    rowActions: {
        column: 'Acties',
        menu: 'Acties voor {label}',
        single: '{action}: {label}',
    },
    sidebar: {
        description: 'Toont de zijbalk op mobiel.',
        title: 'Zijbalk',
        toggle: 'Zijbalk tonen of verbergen',
    },
    sortable: {
        cancelled:
            'Geannuleerd. {label} staat weer op positie {position, number} van {total, number}.',
        dropped:
            '{label} neergezet op positie {position, number} van {total, number}.',
        droppedInPlace:
            '{label} neergezet. De positie blijft {position, number} van {total, number}.',
        grabbed:
            '{label} opgepakt, positie {position, number} van {total, number}.',
        grabbedByKeyboard:
            '{label} opgepakt, positie {position, number} van {total, number}. Verplaats met {orientation, select, horizontal {pijltje links en rechts} vertical {pijltje omhoog en omlaag} other {de pijltjestoetsen}}, zet neer met spatie of Enter, of annuleer met Escape.',
        instructions:
            'Druk op spatie of Enter om een item op te pakken. Verplaats het met {orientation, select, horizontal {pijltje links en rechts} vertical {pijltje omhoog en omlaag} other {de pijltjestoetsen}}, zet het neer met spatie of Enter, of annuleer met Escape.',
        outside: '{label} is buiten de lijst.',
        over: '{label}, positie {position, number} van {total, number}.',
        roleDescription: 'verplaatsbaar item',
    },
    status: {
        computing: 'Berekenen',
        loading: 'Laden',
        notAvailable: 'Niet beschikbaar',
    },
    table: {
        ascending: 'Oplopend sorteren',
        clearFilters: 'Filters wissen',
        columns: 'Kolommen',
        descending: 'Aflopend sorteren',
        empty: 'Niets te tonen',
        expand: 'Uitklappen',
        filters: 'Filters',
        filtersActive: 'Filters staan aan',
        hideDetails: 'Details verbergen',
        noResults: 'Geen resultaten',
        pageSize: 'Rijen per pagina',
        range: '{first}-{last}',
        rangeOfTotal: '{first}-{last} van {total}',
        search: 'Zoeken',
        searches: {
            balances: 'Saldo’s zoeken',
            decisions: 'Beslissingen zoeken',
            entries: 'Payouts en kosten zoeken',
            fees: 'Kosten zoeken',
            firms: 'Firms zoeken',
            payouts: 'Payouts zoeken',
            plans: 'Plannen zoeken',
            risks: 'Risico’s zoeken',
            rounds: 'Rondes zoeken',
            rows: 'Rijen zoeken',
            ruleBreaks: 'Overtredingen zoeken',
            subscriptions: 'Abonnementen zoeken',
            totals: 'Totalen zoeken',
            transfers: 'Stortingen zoeken',
        },
        showDetails: 'Details tonen',
        sortBy: 'Sorteren op',
        wholeCount: '{count, plural, one {# resultaat} other {# resultaten}}',
    },
    time: {
        hour: 'Uur',
        minute: 'Minuut',
    },
};
