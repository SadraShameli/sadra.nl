export const firmsPageMessages = {
    addAccount: 'Add account',
    cells: {
        firstPurchase: 'First bought {date}',
        since: 'Since {date}',
    },
    columns: {
        active: 'Open accounts',
        firm: 'Firm',
        lastActivity: 'Last activity',
        lifetime: 'Accounts',
        movedLive: 'Moved live',
        status: 'Status',
        transferRate: 'Chance to go live',
    },
    emptyDescription: 'Firms appear here after you add your first account.',
    emptyTitle: 'No firms yet',
    form: {
        changeStatus: 'Change status',
        chooseReason: 'Choose a reason',
        couldNotSave: 'Could not save',
        description: 'Whether you still buy accounts at this firm.',
        reason: 'Reason',
        save: 'Save',
        saved: '{status} saved.',
        sentLiveOn: 'Moved to live on',
        since: 'Since',
        status: 'Status',
        title: 'Status of {firm}',
    },
    lead: 'Your firms, and whether you are ready for larger accounts.',
    loadFailed: 'Your firms could not be loaded',
    missing: {
        lastActivity: 'Nothing has happened here yet.',
    },
    rosterTitle: 'Your firms',
    scaleGate: {
        condition: {
            'cohort-multiple-not-above-one': 'Return of your ended accounts',
            'cohort-sample-below-threshold': 'Ended accounts',
            'eval-attempts-below-threshold': 'Eval attempts',
            'funded-accounts-below-threshold': 'Funded accounts',
            'pooled-net-not-beyond-noise': 'Profit that is more than luck',
            'trades-below-threshold': 'Trades in your journal',
        },
        description:
            'Meet all six before you buy larger accounts. You set the numbers in your rulebook.',
        met: 'Met',
        noProfitYet: 'No funded months yet',
        noReturnYet: 'No ended accounts yet',
        notMet: 'Not met yet',
        notReady: 'Not yet',
        profit: '{profit} a month per funded account, needs more than {needed}',
        profitWithoutMargin:
            '{profit} a month per funded account, needs a second month',
        progress: '{count}, at least {needed} needed',
        ready: 'Ready',
        return: '{multiple}, needs more than {needed}',
        thresholdsNotSet:
            'Fill in <link>your rulebook</link> how many results you want to see before you buy larger accounts.',
        title: 'Ready for larger accounts?',
    },
    statusesOutdated:
        'Your firms could not be refreshed, so you cannot save now.',
    transferRate: {
        estimate: '{rate}, from {sampleSize}',
        estimateWithInterval:
            '{rate} (between {lower} and {upper}), from {sampleSize}',
        minimum:
            'The chance to go live is shown from {minimum} paid payouts or funded months at a firm.',
        perFundedAccountMonth: 'Per funded month',
        perPaidPayout: 'Per payout',
    },
} as const;
