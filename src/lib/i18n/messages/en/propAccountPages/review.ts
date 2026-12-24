export const reviewPageMessages = {
    accept: 'Accept this size into the decision log',
    adherence: {
        description: 'Reviewing as of {date}.',
        info: 'Based on each account latest decision, whatever its date. Followed means the actual risk is within {step} of the accepted risk ({note}), the same rule as the overview.',
        notRecorded:
            '{count, plural, one {{decisions} decision has no recorded actual risk} other {{decisions} decisions have no recorded actual risk}}; record it in the decision log on the account page.',
        rate: 'Adherence: {rate} ({followed} of {measured} latest decisions with a recorded actual risk followed)',
        rateMissing: 'Adherence: no decision has a recorded actual risk yet',
        title: 'Adherence',
    },
    alreadyRecorded: 'Already recorded for {date}',
    eitherField: '{first} or {second}',
    emptyAction: 'Add account',
    emptyDescription: 'The review covers active accounts on a modeled plan.',
    emptyTitle: 'No account to review',
    fieldOnDate: '{field} on {date}',
    lastDecision: {
        accepted: '(accepted {accepted})',
        acceptedAndActual: '(accepted {accepted}, actual {actual})',
        adherence: {
            followed: 'followed',
            'not-followed': 'not followed',
            'not-recorded': 'actual risk not recorded',
        },
        line: 'Last decision on {date}: {adherence}',
        lineBelow:
            'Last decision on {date}: {adherence} (traded below the accepted risk)',
    },
    lead: 'Enter this week’s snapshot for every active account, see the size change since last week, and accept sizes into the decision log.',
    ledgerOnly:
        '{count, plural, =0 {Ledger-only accounts are not part of} one {{accounts} ledger-only account is left out of} other {{accounts} ledger-only accounts are left out of}} this review. They carry a balance only, so there is no plan to size a row against.',
    loadFailed: 'Could not load the weekly review',
    loadFailedDetail:
        'The review needs your accounts, the stage each had on the review date, latest snapshots, latest decisions, events, payouts, violations and rulebook together. It is not shown from partial data, so no adherence rate or size change is built from missing records.',
    metaDescription:
        'Enter this week’s snapshot for every active account, with plausibility checks, the size change since last week, and accepted sizes into the decision log.',
    metaTitle: 'Weekly review',
    missingFields: 'Needs: {fields}',
    navigation: {
        label: 'Accounts in this review',
        next: 'Next account',
        position: '{position} of {total}',
        previous: 'Previous account',
        select: 'Account to review',
        status: {
            'needs-fixes': 'Needs fixes',
            'not-updated': 'Not updated',
            ready: 'Ready to record',
            recorded: 'Already recorded',
        },
    },
    nothingToRecord:
        'Nothing to record this week: enter a snapshot for an account',
    nothingToRecordUnchanged:
        'Nothing to record this week: enter a snapshot for an account or tick {option}',
    notUpdated:
        '{count, plural, one {{accounts} account not updated: it is} other {{accounts} accounts not updated: they are}} left out of the snapshots and decisions of this review unless you enter a snapshot.',
    notUpdatedUnchanged:
        '{count, plural, one {{accounts} account not updated: it is} other {{accounts} accounts not updated: they are}} left out of the snapshots and decisions of this review unless you enter a snapshot or tick {option}.',
    payout: {
        newer: 'A payout is newer than the last balance, so that balance is no longer right. Enter the balance after the payout.',
        sameDay:
            'A payout is dated on the day of the last balance, so that balance may be from before the payout. Enter the balance after the payout.',
        sameDayWarning:
            'A payout has the same date as this balance: enter the balance after that payout.',
    },
    ready: '{count, plural, one {{ready} of {total} account} other {{ready} of {total} accounts}} ready to record',
    recorded: '{count, plural, other {Recorded {snapshots} snapshots}}',
    recordUnchanged: 'Record as unchanged',
    refreshFailed: 'Could not refresh',
    refreshFailedDetail:
        'Some data could not be reloaded, so what you see may be out of date. Your entries are kept; submitting waits until it loads.',
    saveFailed: 'Could not save this review',
    sizing: {
        assumptions:
            'Takes off every payout dated after the balance. Does not check the live triggers or plan rule changes.',
        assumptionsTitle: 'Sizing assumptions',
        change: '({amount} vs last week)',
        headline: 'Risk per trade under {rule}',
        notReady: {
            'new-balance-needed':
                'Enter the balance after the payout to size this account',
            'no-eval-advice': 'No eval advice on an instant-funded plan',
            'not-modeled': 'Complete the entry above to size it',
            'reconstruction-failed':
                'Could not size this account from the entry',
            stale: 'Stale; no amount suggested',
        },
    },
    skipped:
        '{count, plural, one {{accounts} account} other {{accounts} accounts}} skipped',
    storedUnder:
        'A payout came after the review date, so this entry is stored under {date}: enter the balance of that day.',
    submit: 'Submit this week’s review',
    title: 'Weekly review',
    unchangedSince: 'Unchanged since {date}',
    violations: {
        alreadyLogged: 'Violation already logged for this decision.',
        cost: '(cost {amount})',
        log: 'Log violation',
        logFor: 'Log violation for {account}',
        none: 'No violations recorded from {from} to {to}.',
        period: 'Violations from {from} to {to}:',
    },
} as const;
