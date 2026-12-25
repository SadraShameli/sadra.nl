export const reviewPageMessages = {
    accept: 'Accept this risk',
    adherence: {
        description: 'Up to and including {date}.',
        info: 'Followed means that your real risk was within {step} of the risk you accepted ({note}).',
        notRecorded:
            '{count, plural, one {{decisions} decision has} other {{decisions} decisions have}} no real risk yet. Fill it in on the account page.',
        rate: 'You followed {followed} of your {measured} latest decisions ({rate})',
        rateMissing: 'No decision has a real risk yet',
        title: 'Did you follow the plan?',
    },
    alreadyRecorded: 'Already recorded for {date}',
    eitherField: '{first} or {second}',
    emptyAction: 'Add account',
    emptyDescription: 'Add an account to start your weekly review.',
    emptyTitle: 'No accounts to review',
    fieldOnDate: '{field} on {date}',
    lastDecision: {
        accepted: '(accepted {accepted})',
        acceptedAndActual: '(accepted {accepted}, real {actual})',
        adherence: {
            followed: 'followed',
            'not-followed': 'not followed',
            'not-recorded': 'real risk not filled in',
        },
        line: 'Last decision on {date}: {adherence}',
        lineBelow: 'Last decision on {date}: {adherence} (you risked less)',
    },
    lead: 'Enter this week’s balances and see your new risk per trade.',
    ledgerOnly:
        '{count, plural, =0 {Accounts with only a balance are not} one {{accounts} account with only a balance is not} other {{accounts} accounts with only a balance are not}} in this review.',
    loadFailed: 'Could not load the weekly review',
    loadFailedDetail:
        'Some of your data could not be loaded, so nothing is shown.',
    metaDescription:
        'Enter this week’s balances and see your new risk per trade.',
    metaTitle: 'Weekly review',
    missingFields: 'Still needed: {fields}',
    navigation: {
        label: 'Accounts in this review',
        next: 'Next account',
        position: '{position} of {total}',
        previous: 'Previous account',
        select: 'Account',
        status: {
            'needs-fixes': 'Needs a correction',
            'not-updated': 'No new balance',
            ready: 'Ready to save',
            recorded: 'Already saved',
        },
    },
    nothingToRecord: 'Enter a balance for at least one account',
    nothingToRecordUnchanged:
        'Enter a balance for at least one account or choose “{option}”',
    notUpdated:
        '{count, plural, one {{accounts} account has no new balance and is} other {{accounts} accounts have no new balance and are}} left out.',
    notUpdatedUnchanged:
        '{count, plural, one {{accounts} account has no new balance and is} other {{accounts} accounts have no new balance and are}} left out, unless you choose “{option}”.',
    payout: {
        newer: 'You had a payout after the last balance. Enter the balance after that payout.',
        sameDay:
            'You had a payout on the day of the last balance. Enter the balance after that payout.',
        sameDayWarning:
            'You had a payout on this date. Enter the balance after that payout.',
    },
    progress:
        '{recorded, number} of {total, number} recorded{ready, plural, =0 {} other {, {ready, number} ready to save}}{toDo, plural, =0 {} other {, {toDo, number} to do}}',
    recorded:
        '{count, plural, one {{snapshots} balance saved} other {{snapshots} balances saved}}.',
    recordUnchanged: 'Save as unchanged',
    refreshFailed: 'Could not refresh',
    refreshFailedDetail:
        'What you see may be out of date. What you filled in is kept.',
    saveFailed: 'Could not save this review',
    sizing: {
        assumptions: 'Payouts after this balance are taken off.',
        assumptionsTitle: 'How this is calculated',
        change: '({amount} compared with last week)',
        headline: 'Risk per trade according to {rule}',
        notReady: {
            'new-balance-needed': 'Enter the balance after the payout first',
            'no-eval-advice': 'This plan has no eval',
            'not-modeled': 'Complete the fields above first',
            'reconstruction-failed':
                'No risk could be calculated from this balance',
            stale: 'The balance is too old',
        },
    },
    skipped:
        '{count, plural, one {{accounts} account} other {{accounts} accounts}} skipped.',
    storedUnder:
        'You had a payout after this week, so this balance is saved for {date}. Enter the balance of that day.',
    submit: 'Save this week',
    title: 'Weekly review',
    unchangedSince: 'Unchanged since {date}',
    violations: {
        alreadyLogged: 'You already added a violation for this decision.',
        cost: '(cost {amount})',
        log: 'Add violation',
        logFor: 'Add a violation for {account}',
        none: 'No violations from {from} to {to}.',
        period: 'Violations from {from} to {to}:',
    },
} as const;
