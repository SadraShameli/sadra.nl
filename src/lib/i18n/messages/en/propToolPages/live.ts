export const liveMessages = {
    basis: 'From {trials} simulations of one year ({days} trading days). ± is the margin of the simulation.',
    bustProbability: 'Chance to lose the account',
    chooseInstrument: 'Choose an instrument',
    daysToBust: 'If it is lost, after',
    daysToFirstWithdrawal: 'Days until the first withdrawal',
    expectedAnnualWithdrawals: 'Withdrawals per year, average',
    inactivityClosure: 'Closed because you did not trade',
    info: 'Uses your win rate, reward to risk and trades per day. The risk per trade follows the cushion of the live account, rounded to whole contracts, and not the risk in your inputs. The real value lies within ± about two times out of three, and nearly always within twice that.',
    instrument: 'Instrument',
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
        instrument: 'Choose an instrument.',
        'payout-request':
            'Enter a payout amount above $0 in your inputs, or leave it empty.',
        sizing: 'Choose an instrument and a stop first.',
        stop: 'Enter a stop.',
    },
    title: 'What to expect',
    withdrawalsByHorizon: 'Withdrawals in this year, middle',
} as const;
