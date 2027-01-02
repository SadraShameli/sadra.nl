export const reviewPageMessages = {
    accept: 'Accept this risk',
    adherence: {
        info: 'Followed means that your real risk was within {step} of the risk you accepted ({note}).',
        notRecorded:
            '{count, plural, one {{decisions} decision has} other {{decisions} decisions have}} no real risk yet. Fill it in on the account page.',
        rate: '{rate}, {followed} of your {measured} latest decisions followed',
        rateMissing: 'No decision has a real risk yet',
        title: 'Did you follow the plan?',
    },
    alreadyRecorded: 'Already saved for {date}.',
    balanceOf: 'Enter the balance at the end of {date}.',
    editRecorded: 'Edit',
    eitherField: '{first} or {second}',
    emptyAction: 'Add account',
    emptyDescription: 'Add an account to start your weekly review.',
    emptyTitle: 'No accounts to review',
    fieldOnDate: '{field} on {date}',
    lastDecision: {
        accepted: 'Accepted {accepted}.',
        acceptedAndActual: 'Accepted {accepted}, real {actual}.',
        adherence: {
            followed: 'followed',
            'not-followed': 'not followed',
            'not-recorded': 'real risk not filled in',
        },
        line: 'Last decision on {date}: {adherence}.',
        lineBelow: 'Last decision on {date}: {adherence} (you risked less).',
    },
    lead: 'Enter this week’s balances and see your new risk per trade.',
    ledgerOnly:
        '{count, plural, one {{accounts} account is not in this review: only its balance is known.} other {{accounts} accounts are not in this review: only their balances are known.}}',
    loadFailed: 'Could not load the weekly review',
    loadFailedDetail:
        'Some of your data could not be loaded, so nothing is shown.',
    missingFields: 'Still needed: {fields}',
    navigation: {
        label: 'Accounts in this review',
        next: 'Next account',
        position: '{position} of {total}',
        previous: 'Previous account',
        select: 'Account',
        status: {
            incomplete: 'Not complete yet',
            'needs-fixes': 'Needs a correction',
            'not-updated': 'No new balance',
            ready: 'Ready to save',
            recorded: 'Already saved',
        },
    },
    notUpdated:
        '{count, plural, one {{accounts} account has no new balance yet. It is left out until you update it.} other {{accounts} accounts have no new balance yet. They are left out until you update them.}}',
    payout: {
        countDiffers:
            '{count, plural, =0 {You recorded no payouts here.} one {You recorded {count, number} payout here.} other {You recorded {count, number} payouts here.}} Check this number, or record the payout on the account page.',
        newer: 'You had a payout after the last balance. Enter the balance after that payout.',
        sameDay:
            'You had a payout on the day of the last balance. Enter the balance after that payout.',
        sameDayWarning:
            'You had a payout on this date. Enter the balance after that payout.',
    },
    progress:
        '{recorded, number} of {total, number} saved{toDo, plural, =0 {{ready, plural, =0 {} other {, {ready, number} ready}}} other {, {ready, plural, =0 {none} other {{ready, number}}} ready}}',
    recorded:
        '{count, plural, one {{snapshots} balance saved} other {{snapshots} balances saved}}.',
    recordUnchanged: 'Save as unchanged',
    refreshFailed: 'Could not refresh',
    refreshFailedDetail:
        'What you see may be out of date. What you filled in is kept.',
    restarted:
        'The account changed stage or was reset after the last balance. Add a new balance.',
    saveFailed: 'Could not save this review',
    sizing: {
        assumptions: 'Payouts after this balance are taken off.',
        assumptionsTitle: 'How this is calculated',
        change: '{amount} compared with last week',
        notReady: {
            'new-balance-needed':
                'Not known yet: this balance is from before a payout, a reset or a new stage.',
            'no-eval-advice': 'Not available: this plan has no eval.',
            'not-modeled': 'Not known yet: fill in the fields above.',
            'reconstruction-failed':
                'Not known: no risk could be calculated from this balance.',
            'rules-changed':
                'Not known: the rules of the plan changed. Check them on the page of this account first.',
            stale: 'Not known: the balance of {date} is too old. An eval or live account needs the balance of the last trading day.',
        },
        ownRules:
            'From your rulebook. Different from the standard rules: {rules}.',
        standardRules: 'From your rulebook, which has the standard rules.',
        title: 'Risk per trade',
        unchanged: 'The same as last week',
    },
    skipped:
        '{count, plural, one {{accounts} account} other {{accounts} accounts}} skipped.',
    stillFrom: 'Still from {date}.',
    storedUnder:
        'You had a payout after this week, so this balance is saved for {date}. Enter the balance of that day.',
    submit: 'Save this week',
    unchangedSince: 'Unchanged since {date}',
    violations: {
        alreadyLogged: 'You already added a violation for this decision.',
        cost: '(cost {amount})',
        log: 'Add violation',
        logFor: 'Add violation for {account}',
        none: 'No violations from {from} to {to}.',
        period: 'Violations from {from} to {to}:',
    },
} as const;
