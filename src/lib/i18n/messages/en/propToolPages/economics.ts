export const economicsMessages = {
    attemptPrice: 'Average cost per attempt',
    averagePayout: 'Average payout',
    breakevenPassRate:
        'Pass rate to break even{hasLiveTransfer, select, yes { (with money from live)} other {}}',
    evPerAttempt: 'Expected per attempt = {formula}',
    fundedTrials: '({count} funded accounts)',
    fundedValue: {
        'credit-free': 'Payouts of a funded account in {days} days',
    },
    fundedValueToCost:
        'Payouts once funded, for each $1 of cost{hasLiveTransfer, select, yes { (with money from live)} other {}}',
    payoutGivenFunded: 'Chance of a payout once funded',
    payoutsPerPaidFunded: 'Payouts per account that pays out',
    perAttemptPass: 'Chance to pass the eval',
    title: 'Cost and return per attempt',
    trials: '({count} simulations)',
} as const;
