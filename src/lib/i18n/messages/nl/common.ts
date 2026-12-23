import { type commonMessages } from '~/lib/i18n/messages/en/common';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchCommonMessages: Translated<typeof commonMessages> = {
    actions: {
        cancel: 'Annuleren',
        close: 'Sluiten',
        delete: 'Verwijderen',
        edit: 'Bewerken',
        next: 'Volgende',
        previous: 'Vorige',
        saving: 'Opslaan…',
        tryAgain: 'Opnieuw proberen',
    },
    carousel: {
        next: 'Volgende dia',
        previous: 'Vorige dia',
        role: 'carrousel',
        slide: 'dia',
    },
    colorMode: {
        toggle: 'Wisselen tussen lichte en donkere modus',
    },
    command: {
        description: 'Doorzoek de opdrachten en kies er een.',
        title: 'Opdrachtenmenu',
    },
    datePicker: {
        isoPlaceholder: 'JJJJ-MM-DD',
        openCalendar: 'Kalender openen',
        pickDate: 'Kies een datum',
        pickRange: 'Kies een periode',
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
                'We hebben je een link gestuurd om je account te verwijderen. Klik erop om door te gaan. De link verloopt over {lifetime}.',
            'sign-in':
                'We hebben je een inloglink gestuurd. Klik erop om door te gaan. De link verloopt over {lifetime}.',
            verification:
                'We hebben je een verificatielink gestuurd. Klik erop om door te gaan. De link verloopt over {lifetime}.',
        },
    },
    emptyState: {
        noMatches: 'Geen {noun} gevonden',
        noMatchesHint: 'Probeer een andere zoekopdracht of wis de filters.',
    },
    error: {
        globalLead:
            'De site liep tegen een onverwachte fout aan. Je gegevens zijn veilig. Probeer het opnieuw en kom over een paar minuten terug als het blijft gebeuren.',
        globalTitle: 'Er ging iets mis',
        propAccounts: 'Prop-accounts',
        propCalculator: 'De prop-calculator',
        sectionLead:
            'Er ging iets mis bij het laden van {scope, select, page {deze pagina} other {dit onderdeel}}. Je gegevens zijn veilig. Probeer het opnieuw en herlaad de pagina of kom over een paar minuten terug als het blijft gebeuren.',
        sectionTitle: 'Laden mislukt: {section}',
    },
    filePicker: {
        choose: 'Bestand kiezen',
        drop: 'of sleep het hierheen',
        rejected: 'Dat bestandstype wordt hier niet geaccepteerd',
        replace:
            'Kies een ander bestand of sleep het hierheen om dit te vervangen',
    },
    info: {
        about: 'Over {title}',
        aboutPanel: 'Over dit paneel',
        aboutPart: 'Over dit onderdeel',
    },
    languagePicker: {
        current: 'Taal: {language}',
    },
    navigationBlocker: {
        confirm: 'Verlaten',
        description:
            'Je hebt niet-opgeslagen wijzigingen. Als je nu weggaat, gaan ze verloren.',
        title: 'Verlaten zonder op te slaan?',
    },
    notifications: {
        label: 'Meldingen',
    },
    pagination: {
        label: 'paginering',
        morePages: 'Meer pagina’s',
        next: 'Naar de volgende pagina',
        previous: 'Naar de vorige pagina',
    },
    rowActions: {
        column: 'Acties',
        menu: 'Acties voor {label}',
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
    },
    status: {
        computing: 'Berekenen',
        loading: 'Laden',
        loadingPanel: 'Paneel laden',
        notAvailable: 'Niet beschikbaar',
    },
    table: {
        clearFilters: 'Filters wissen',
        columns: 'Kolommen',
        empty: 'Geen rijen.',
        expand: 'Uitklappen',
        hideDetails: 'Details verbergen',
        noResults: 'Geen resultaten',
        range: '{first} tot en met {last}',
        rangeOfTotal: '{first} tot en met {last} van {total}',
        search: 'Zoeken…',
        showDetails: 'Details tonen',
        toggleColumns: 'Kolommen tonen of verbergen',
    },
    time: {
        hour: 'Uur',
        minute: 'Minuut',
    },
};
