export const commonMessages = {
    actions: {
        cancel: 'Cancel',
        close: 'Close',
        delete: 'Delete',
        edit: 'Edit',
        next: 'Next',
        previous: 'Previous',
        saving: 'Saving…',
        tryAgain: 'Try again',
    },
    breadcrumb: {
        label: 'breadcrumb',
        more: 'More',
    },
    carousel: {
        next: 'Next slide',
        previous: 'Previous slide',
        role: 'carousel',
        slide: 'slide',
    },
    colorMode: {
        toggle: 'Toggle light and dark mode',
    },
    command: {
        description: 'Search through commands and pick one.',
        title: 'Command Menu',
    },
    datePicker: {
        isoPlaceholder: 'YYYY-MM-DD',
        openCalendar: 'Open calendar',
        pickDate: 'Pick a date',
        pickRange: 'Pick a date range',
    },
    editor: {
        applyLink: 'Apply link',
        blockquote: 'Quote',
        blockType: 'Block type',
        bold: 'Bold',
        bulletList: 'Bullet list',
        code: 'Code',
        codeBlock: 'Code block',
        commands: 'Commands',
        content: 'Editor',
        heading1: 'Heading 1',
        heading2: 'Heading 2',
        heading3: 'Heading 3',
        horizontalRule: 'Divider',
        italic: 'Italic',
        link: 'Link',
        linkPlaceholder: 'Paste a link',
        linkUrl: 'URL',
        noResults: 'No results',
        orderedList: 'Numbered list',
        paragraph: 'Text',
        redo: 'Redo',
        removeLink: 'Remove link',
        strike: 'Strikethrough',
        taskList: 'Task list',
        toolbar: 'Formatting',
        underline: 'Underline',
        undo: 'Undo',
    },
    emailLink: {
        sent: {
            'account-deletion':
                "We've sent you an account deletion link. Click it to continue. The link expires in {lifetime}.",
            'sign-in':
                "We've sent you a sign-in link. Click it to continue. The link expires in {lifetime}.",
            verification:
                "We've sent you a verification link. Click it to continue. The link expires in {lifetime}.",
        },
    },
    emptyState: {
        noMatches: 'No matching {noun}',
        noMatchesHint: 'Try a different search or clear the filters.',
    },
    error: {
        globalLead:
            'The site hit an unexpected error. Your data is safe. Try again, and if it keeps happening, come back in a few minutes.',
        globalTitle: 'Something went wrong',
        propAccounts: 'Prop accounts',
        propCalculator: 'The prop calculator',
        sectionLead:
            'Something went wrong while loading {scope, select, page {this page} other {this section}}. Your data is safe. Try again, and if it keeps happening, reload the page or come back in a few minutes.',
        sectionTitle: '{section} could not load',
    },
    filePicker: {
        choose: 'Choose file',
        drop: 'or drop it here',
        rejected: 'That file type is not accepted here',
        replace: 'Choose or drop another file to replace it',
    },
    info: {
        about: 'About {title}',
        aboutPanel: 'About this panel',
        aboutPart: 'About this part',
    },
    languagePicker: {
        current: 'Language: {language}',
    },
    listLimit: {
        readings: 'Only the newest {limit} readings are listed.',
        recordings: 'Only the newest {limit} recordings are listed.',
        workouts: 'Only the newest {limit} workouts are listed.',
    },
    navigationBlocker: {
        confirm: 'Leave',
        description: 'You have unsaved changes. Leaving now discards them.',
        title: 'Leave without saving?',
    },
    notifications: {
        label: 'Notifications',
    },
    pagination: {
        label: 'pagination',
        morePages: 'More pages',
        next: 'Go to next page',
        previous: 'Go to previous page',
    },
    refreshFailed: {
        account: 'The account could not be refreshed',
        'account events': 'The account events could not be refreshed',
        'accounting data': 'The accounting data could not be refreshed',
        accounts: 'The accounts could not be refreshed',
        'account totals': 'The account totals could not be refreshed',
        balances: 'The balances could not be refreshed',
        'deposits and withdrawals':
            'The deposits and withdrawals could not be refreshed',
        fees: 'The fees could not be refreshed',
        'firm statements': 'The firm statements could not be refreshed',
        'journal edge': 'The journal edge could not be refreshed',
        ledger: 'The ledger could not be refreshed',
        'ledger accounts': 'The ledger accounts could not be refreshed',
        mutations: 'The mutations could not be refreshed',
        payouts: 'The payouts could not be refreshed',
        'rule violations': 'The rule violations could not be refreshed',
        runs: 'The runs could not be refreshed',
        'stored DP solves': 'The stored DP solves could not be refreshed',
        transactions: 'The transactions could not be refreshed',
    },
    rowActions: {
        column: 'Actions',
        menu: 'Actions for {label}',
    },
    sidebar: {
        description: 'Displays the mobile sidebar.',
        title: 'Sidebar',
        toggle: 'Toggle Sidebar',
    },
    sortable: {
        cancelled:
            'Cancelled. {label} is back at position {position, number} of {total, number}.',
        dropped:
            'Dropped {label} at position {position, number} of {total, number}.',
        droppedInPlace:
            'Dropped {label}. It stays at position {position, number} of {total, number}.',
        grabbed:
            'Grabbed {label}, position {position, number} of {total, number}.',
        grabbedByKeyboard:
            'Grabbed {label}, position {position, number} of {total, number}. Use the {orientation, select, horizontal {left and right arrow keys} vertical {up and down arrow keys} other {arrow keys}} to move it, Space or Enter to drop it, or Escape to cancel.',
        instructions:
            'To pick up an item, press Space or Enter. Use the {orientation, select, horizontal {left and right arrow keys} vertical {up and down arrow keys} other {arrow keys}} to move it, Space or Enter to drop it, or Escape to cancel.',
        outside: '{label} is outside the list.',
        over: '{label}, position {position, number} of {total, number}.',
        roleDescription: 'sortable item',
    },
    status: {
        computing: 'Computing',
        loading: 'Loading',
        loadingPanel: 'Loading panel',
        notAvailable: 'Not available',
    },
    table: {
        clearFilters: 'Clear filters',
        columns: 'Columns',
        empty: 'No rows.',
        expand: 'Expand',
        hideDetails: 'Hide details',
        noResults: 'No results',
        range: '{first} to {last}',
        rangeOfTotal: '{first} to {last} of {total}',
        search: 'Search…',
        showDetails: 'Show details',
        toggleColumns: 'Toggle columns',
    },
    time: {
        hour: 'Hour',
        minute: 'Minute',
    },
} as const;
