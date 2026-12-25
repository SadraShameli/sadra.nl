export const propOverviewExpectedNetMessages = {
    activeSlots: 'Funded accounts',
    assumptionsLabel: 'How this is calculated',
    creditBasis:
        'The large figure counts only payouts you receive. The other one also counts the payout that is still open at the end.',
    creditSensitive:
        '{plan}: counting only what you receive, another payout amount is best.',
    documented: 'Your rules',
    documentedInclusive: 'Your rules, with the last open payout',
    documentedNet: 'Per account, your rules',
    documentedRequest: 'Your payout amount',
    documentedTimesSlots: 'Net per month, your rules',
    emptyTitle: 'No accounts with a plan yet',
    fractionalBasis:
        'Without an instrument and a stop, risks are not rounded to whole contracts.',
    freshStarts:
        'Both figures start with a new account. “Your rules” uses your rulebook, the other one the best payout amount.',
    noPlans: 'None of your plans can be calculated.',
    optimum: 'Best payout amount',
    optimumInclusive: 'Best payout amount, with the last open payout',
    optimumNet: 'Per account, best payout amount',
    optimumRequest: 'Best payout amount',
    optimumTimesSlots: 'Net per month, best payout amount',
    orderSensitive:
        'Which plan earns most depends on the payout amount you choose.',
    rank: '{rank} of {total}',
    rankDocumented: 'Place, your rules',
    rankOptimum: 'Place, best payout amount',
    refusedTitle: 'Not calculated',
    rulebookFailed: 'Not calculated: your {sources} could not be loaded.',
    rulebookPending: 'Calculated once your {sources} is loaded.',
    run: {
        'account-from-state': 'Value of the account now',
        'documented-run': 'Your rules',
        'payout-size-optimum': 'Best payout amount',
        'plan-values': 'Value of a new account',
        'portfolio-projection': 'Look ahead',
        'retire-comparison': 'Stop or keep trading',
        'value-chain': 'Value per step',
    },
    startBasis: 'New account',
} as const;
