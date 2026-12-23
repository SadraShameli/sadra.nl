export const economicsMessages = {
    attemptPrice: 'Attempt price',
    averagePayout: 'Average payout',
    breakevenPassRate:
        'Breakeven pass rate{hasLiveTransfer, select, yes { (incl. live transfer cash)} other {}}',
    evPerAttempt: 'EV per attempt = {formula}',
    fundedTrials: '(n = {count} funded trials)',
    fundedValue: {
        'credit-free': 'Funded value ({days}-day horizon, credit-free net)',
    },
    fundedValueToCost:
        'Funded value / attempt cost{hasLiveTransfer, select, yes { (incl. live transfer cash)} other {}}',
    payoutGivenFunded: 'P(payout | funded)',
    payoutsPerPaidFunded: 'Payouts per paid funded',
    perAttemptPass: 'Per-attempt pass',
    ratio: '{ratio}, net {net}',
    title: 'Attempt economics',
    trials: '(n = {count} trials)',
} as const;
