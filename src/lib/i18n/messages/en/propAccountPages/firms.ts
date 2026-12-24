export const firmsPageMessages = {
    cells: {
        since: 'since {date}',
    },
    columns: {
        active: 'Active',
        firm: 'Firm',
        firstPurchase: 'First purchase',
        lastActivity: 'Last activity',
        lifetime: 'Lifetime',
        movedLive: 'Moved live',
        status: 'Status',
        transferRate: 'Live-transfer rate',
    },
    emptyDescription: 'A firm appears here once you add an account at it.',
    emptyTitle: 'No firms yet',
    form: {
        changeStatus: 'Change status',
        couldNotSave: 'Could not save',
        description:
            'Whether you are still buying accounts at this firm, and since when.',
        reason: 'Reason',
        save: 'Save',
        saved: '{status} saved',
        sentLiveOn: 'Sent live on',
        since: 'Since',
        status: 'Status',
    },
    lead: 'Your firm roster with status, measured live-transfer rates and scale readiness.',
    loadFailed: 'The firms page could not be loaded',
    metaDescription:
        'Your firm roster with status, measured live-transfer rates and scale readiness.',
    metaTitle: 'Firms',
    missing: {
        firstPurchase: 'No account was bought at this firm yet.',
        lastActivity: 'No dated activity is recorded at this firm yet.',
    },
    rosterTitle: 'Firm roster',
    scaleGate: {
        allMet: 'Every scale-gate condition is met.',
        thresholdsNotSet:
            'Set your sample thresholds on the rulebook to see whether you are ready to scale.',
        title: 'Scale gate',
        unmet: {
            'cohort-multiple-not-above-one':
                'Purchase-cohort multiple is not above 1',
            'cohort-sample-below-threshold':
                'Ended-account sample is below your threshold',
            'eval-attempts-below-threshold':
                'Eval attempts are below your threshold',
            'funded-accounts-below-threshold':
                'Funded accounts are below your threshold',
            'pooled-net-not-beyond-noise':
                'Pooled net per slot is not beyond noise',
            'trades-below-threshold': 'Journal trades are below your threshold',
        },
    },
    statusesLoading:
        'Your firm statuses are still loading, so saving is disabled until they load.',
    statusesOutdated:
        'Your firm statuses may be out of date, so saving is disabled until they load again.',
    title: 'Firms',
    transferRate: {
        estimate: '{rate}, n = {sampleSize}',
        estimateWithInterval:
            '{rate} (95% CI {lower} to {upper}), n = {sampleSize}',
        perFundedAccountMonth: '{estimate} per funded account-month',
        perPaidPayout: '{estimate} per paid payout',
    },
} as const;
