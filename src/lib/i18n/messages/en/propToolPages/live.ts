export const liveMessages = {
    bustProbability: 'Chance to lose the account',
    daysToBust: 'Days until the account is lost',
    daysToFirstWithdrawal: 'Days until the first withdrawal',
    expectedAnnualWithdrawals: 'Withdrawals per year',
    inactivityClosure: 'Closed because you did not trade',
    noBust: 'No simulated live account was lost.',
    noStage: 'No live account for this plan',
    note: {
        approximation:
            'Based on the general live rules of this firm, not on the rules of exactly this plan.',
        'transition-credit':
            'Money that the firm adds when you go live is not counted.',
    },
    notModeled: {
        'already-live': 'This plan is a live account already.',
        'firm-runs-no-live-program':
            'This firm has no live accounts for this plan.',
        'live-terms-unpublished':
            'This firm does not publish its rules for live accounts on this plan.',
        'no-stated-live-path':
            'This firm does not say how this plan goes live.',
        'separate-live-program':
            'The live account of this plan has its own program, which is not calculated here.',
        'size-not-modeled': 'Live accounts are only calculated for $50K.',
        'terminal-stage': 'There is no live account after this plan.',
    },
    noWithdrawal: 'No simulated live account withdrew.',
    refusal: {
        cushion:
            'The live drawdown of this plan never locks, so a live account cannot be calculated.',
        'payout-request':
            'Enter a payout amount above $0 in your inputs, or leave it empty.',
        sizing: 'Choose an instrument and a stop in your inputs.',
    },
    title: 'Live account',
    withdrawalsByHorizon: 'Withdrawals in total',
} as const;
