export const propOverviewAttemptsMessages = {
    averagePayout: 'Average payout',
    breakevenPassRate: 'Pass rate to break even',
    countingNote:
        'The number of attempts counts everything you started, the cost only attempts that ended.',
    durationNote: 'How long an attempt takes does not count.',
    endedNote:
        'The number of attempts counts only those you passed or lost, not evals that are still open. An account without a listed plan always counts as one.',
    finished: 'Ended attempts',
    finishedNote:
        'An ended attempt is a failed eval, or a funded account that counts.',
    fundedValue: 'Payouts per funded account',
    fundedValueToCost: 'Payouts once funded',
    info: 'What one attempt brings in on average, payouts minus costs: your own next to the simulation. Above $0 is good.',
    margin: {
        above: 'Above break-even',
        notAbove: 'Not above break-even',
    },
    marginHeader: 'Compared with break-even',
    modeledEv: 'Expected per attempt, one account',
    modeledFundedValue: 'Expected payouts per funded account',
    modeledPayoutRate: 'Expected share with a payout',
    modeledPayoutsPerPaidFunded: 'Expected number of payouts',
    payoutsPerPaidFunded: 'Payouts per account that pays out',
    perAttempt: '{amount} per attempt',
    realizedEv: 'Your own per attempt',
    realizedHorizon: {
        approximated:
            'A funded account counts once it has ended or is {days} days old.',
        engine: 'A funded account counts once it has ended or is {calendarDays} days old ({tradingDays} trading days), the same period as in the simulation.',
    },
    throughput: {
        emptyTitle: 'No attempts yet',
        meanPerMonth: 'Average per month',
        total: 'All firms',
    },
} as const;
