export const liveMessages = {
    bustProbability: 'Bust probability',
    daysToBust: 'Median days to bust',
    daysToFirstWithdrawal: 'Median days to first withdrawal',
    expectedAnnualWithdrawals: 'Expected withdrawals per year',
    inactivityClosure: 'Closed for inactivity',
    noBust: 'No simulated live account busted.',
    noStage: 'No live stage modeled',
    note: {
        approximation:
            "This is a firm-level approximation of the live stage, not verified against this exact plan's own terms.",
        'transition-credit':
            'No one-off live transition credit is assumed here, since that depends on trading history a standalone simulation does not have.',
    },
    notModeled: {
        'already-live':
            'This plan is itself a live account, so there is no separate live stage to simulate.',
        'firm-runs-no-live-program':
            'This firm runs no live program for this plan.',
        'live-terms-unpublished':
            'This firm has not published live-account terms for this plan.',
        'no-stated-live-path':
            'This plan has no stated path to a live account.',
        'separate-live-program':
            "This plan's live account runs on a separate program that this tool does not model.",
        'size-not-modeled': 'Live terms are modeled for the $50K size only.',
        'terminal-stage':
            'This plan is a terminal stage, so there is no further live account.',
    },
    noWithdrawal: 'No simulated live account withdrew.',
    refusal: {
        cushion:
            "This plan's live drawdown has no lock threshold to derive a retained cushion from, so live sizing cannot be modeled for it here.",
        'payout-request':
            'Payout request size must be a positive dollar amount to size a live withdrawal. Set it above $0 in the inputs, or leave it blank to use the account rulebook default.',
        sizing: 'Live sizing needs an instrument and a stop distance in points, so percent-of-cushion risk is placed in whole contracts. Set both in the inputs.',
    },
    title: 'Live stage results',
    withdrawalsByHorizon: 'Withdrawals by the horizon (median)',
} as const;
