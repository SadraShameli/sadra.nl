export const propOverviewBankrollMessages = {
    available: 'Your bankroll',
    candidateBudget: 'Budget per month to test',
    candidateBudgetHint: 'See what you can expect back. Nothing is saved.',
    candidateBudgetInvalid: 'Enter an amount above {zero}.',
    injected: 'Put in',
    lossRisk: {
        attemptPays: 'Attempts that paid out',
        batchLoss: 'Chance of a loss',
        batchLossAt: 'Chance of a loss with {attempts}',
        batchLossUnknown: 'Not known yet',
        minimumBudget: 'Budget you need',
        minimumBudgetMissing:
            'No budget can be given: {reason}.{action, select, setThreshold { Fill in your rulebook which chance of a loss you accept.} other {}}',
        noAttemptCost: 'Add your fees to see the chance of a loss.',
        noEndedAttempts: 'No attempt has ended yet.',
        noPayout: 'Chance of no payout',
        sample: 'From {count, plural, one {{count, number, ::group-off} attempt} other {{count, number, ::group-off} attempts}} that ended within {days} days; copied accounts count once.',
        sampleNote: '{note}.',
        title: 'Chance to lose your bankroll',
    },
    moneyWeightedReturn: 'Return per year: {value}',
    reinvested: 'Payouts used again',
    scale: {
        basis: {
            'capacity-fill': 'all accounts you can trade a day, bought once',
            'entered-monthly': 'the budget you entered',
            'plan-limit': 'all accounts your plans still allow, bought once',
        },
        basisLine:
            'For {budget}: {basis}. Your ended accounts gave back {multiple}{range, select, shown { (between {lower} and {upper})} other {}} what you spent on them (from {n, select, 1 {1 account} other {{n} accounts}}).',
        capped: {
            capacity:
                'You cannot trade more accounts than {budget} buys, so that amount is used.',
            'plan-limits':
                'Your plans do not allow more accounts than {budget} buys, so that amount is used.',
        },
        projection: {
            fill: 'Expected back, bought once',
            monthly: 'Expected back per month',
        },
        reason: {
            'capacity-not-set':
                'Fill in your rulebook how many accounts you can trade a day.',
            'no-ended-accounts': 'No account has ended yet.',
        },
        tooFew: 'That is too few to rely on.',
    },
    withdrawals: 'Withdrawals',
} as const;
