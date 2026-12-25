export const propOverviewAttemptsMessages = {
    averagePayout: 'Average payout',
    breakevenPassRate: 'Pass rate to break even',
    countingNote:
        'The number of attempts counts everything you started, the cost only attempts that ended.',
    finished: 'Finished attempts',
    finishedNote:
        'A finished attempt is a failed evaluation, or a funded account that has ended or was funded at least {days, number} days ago. The attempt cost counts every evaluation you passed or failed, so it can be there before an attempt is finished.',
    formulasLabel: 'Your result per plan',
    fundedValue: 'Payouts per funded account',
    fundedValueToCost: 'Payouts for each $1 of cost',
    margin: {
        above: 'Above break-even',
        notAbove: 'Not above break-even',
    },
    marginHeader: 'Compared with break-even',
    modeledEv: 'Expected per attempt',
    modeledEvNote:
        'Expected per attempt comes from the simulation. It does not count how long an attempt takes.',
    modeledFundedValue: 'Expected payouts per funded account',
    modeledPayoutRate: 'Expected share with a payout',
    modeledPayoutsPerPaidFunded: 'Expected number of payouts',
    payoutsPerPaidFunded: 'Payouts per account that pays out',
    perAttempt: '{amount} per attempt',
    realizedEv: 'Your own per attempt',
    realizedEvNote:
        'Your own per attempt comes from your accounts. It does not count how long an attempt takes.',
    realizedHorizon: {
        approximated:
            'A funded account counts once it has ended or is {days} days old.',
        engine: 'A funded account counts once it has ended or is {calendarDays} days old ({tradingDays} trading days), the same period as in the simulation.',
    },
    throughput: {
        byFirm: 'Attempts per month by firm',
        emptyTitle: 'No attempts yet',
        mean: 'On average {mean} attempts per month{perFirm, select, none {} other {, {perFirm} per firm}}.',
        meanByFirm: 'Average attempts per month by firm',
        meanPerMonth: 'Average per month',
        perMonth: 'Attempts per month',
    },
} as const;
