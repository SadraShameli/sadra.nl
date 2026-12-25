export const firmsPageMessages = {
    cells: {
        since: 'Since {date}',
    },
    columns: {
        active: 'Active',
        firm: 'Firm',
        firstPurchase: 'First purchase',
        lastActivity: 'Last activity',
        lifetime: 'In total',
        movedLive: 'Moved live',
        status: 'Status',
        transferRate: 'Chance to go live',
    },
    emptyDescription: 'A firm appears here once you add an account at it.',
    emptyTitle: 'No firms yet',
    form: {
        changeStatus: 'Change status',
        couldNotSave: 'Could not save',
        description: 'Whether you still buy accounts at this firm.',
        reason: 'Reason',
        save: 'Save',
        saved: '{status} saved.',
        sentLiveOn: 'Moved to live on',
        since: 'Since',
        status: 'Status',
    },
    lead: 'Your firms, and whether you are ready for larger accounts.',
    loadFailed: 'Your firms could not be loaded',
    metaDescription:
        'Your firms, and whether you are ready for larger accounts.',
    metaTitle: 'Firms',
    missing: {
        firstPurchase: 'You have not bought an account here yet.',
        lastActivity: 'Nothing has happened here yet.',
    },
    rosterTitle: 'Your firms',
    scaleGate: {
        allMet: 'You are ready for larger accounts.',
        thresholdsNotSet:
            'Fill in your rulebook how many results you want to see before you move to larger accounts.',
        title: 'Ready for larger accounts?',
        unmet: {
            'cohort-multiple-not-above-one':
                'Your ended accounts have not paid back more than they cost',
            'cohort-sample-below-threshold': 'Too few ended accounts',
            'eval-attempts-below-threshold': 'Too few eval attempts',
            'funded-accounts-below-threshold': 'Too few funded accounts',
            'pooled-net-not-beyond-noise': 'Your profit can still be luck',
            'trades-below-threshold': 'Too few trades in your journal',
        },
    },
    statusesOutdated:
        'Your firms could not be refreshed, so you cannot save now.',
    title: 'Firms',
    transferRate: {
        estimate: '{rate}, from {sampleSize}',
        estimateWithInterval:
            '{rate} (between {lower} and {upper}), from {sampleSize}',
        perFundedAccountMonth: 'Per funded month: {estimate}',
        perPaidPayout: 'Per payout: {estimate}',
    },
} as const;
