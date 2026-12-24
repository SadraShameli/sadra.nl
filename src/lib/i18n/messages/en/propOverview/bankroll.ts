export const propOverviewBankrollMessages = {
    available: 'Available bankroll',
    candidateBudget: 'Candidate monthly budget (dollars)',
    candidateBudgetInvalid:
        'Enter an amount above {zero} with at most 2 decimals',
    grownFrom: 'Grown from {amount} injected.',
    injected: 'Injected capital',
    lossRisk: {
        attemptPays: 'Realized P(an attempt pays)',
        batchLoss: 'Realized P(net below zero)',
        batchLossAt: 'Realized P(net below zero) at {attempts}',
        minimumBudget: 'Realized minimum budget',
        minimumBudgetMissing:
            'The minimum budget is not shown: {reason}.{action, select, setThreshold { Set a loss-risk threshold in the rulebook.} other {}}',
        noAttemptCost:
            'No attempt cost is recorded yet, so the realized loss risk cannot be computed.',
        noEndedAttempts: 'Realized loss risk: no ended attempts yet.',
        noPayout: 'Realized P(no payout)',
        sample: 'Measured from {count, plural, one {{count, number, ::group-off} attempt} other {{count, number, ::group-off} attempts}} (copied accounts count once) decided within {days} days of funding ({basis, select, measured {measured} other {assumed}}).',
        sampleNote:
            'Realized loss risk: {note}. No probability or budget is shown.',
        title: 'Realized loss risk',
    },
    moneyWeightedReturn: 'Money-weighted return: {value}',
    optional: 'Optional',
    reinvested: 'Reinvested payouts',
    scale: {
        basis: {
            'capacity-fill':
                'one capacity fill (daily account capacity x cheapest measured attempt cost)',
            'entered-monthly': 'your entered monthly budget',
            'plan-limit':
                'one plan-limit fill (free funded slots x cheapest measured attempt cost)',
        },
        basisLine: 'Budget basis: {basis}.',
        capped: {
            capacity:
                'Your entered monthly budget is above your daily account capacity fill, so it is capped at {budget}.',
            'plan-limits':
                'Your entered monthly budget is above your plan limits, so it is capped at {budget}.',
        },
        line: 'Scale at your measured multiple: {multiple} (95% band {lower} to {upper}, n = {n}) <level></level> {label} {projected} on a budget of {budget}.',
        projection: {
            fill: 'projected for one fill, not a monthly budget',
            monthly: 'projected monthly',
        },
        reason: {
            'capacity-not-set':
                'Set your daily account capacity in the rulebook to see what running your full capacity once would project.',
            'no-ended-accounts':
                'No account has ended yet, so there is no measured multiple to scale.',
        },
    },
    withdrawals: 'Withdrawals',
} as const;
