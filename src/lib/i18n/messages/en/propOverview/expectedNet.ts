export const propOverviewExpectedNetMessages = {
    activeSlots: 'Active funded slots',
    assumptionsLabel:
        'Live-transfer and payout-trigger assumptions behind the figures',
    creditBasis:
        'Headline is credit-free (no horizon credit); the credit-inclusive figure is shown beside it and ranks the plans.',
    creditSensitive:
        '{plan}: the payout-size optimum is credit sensitive, so the credit-free figures would choose another request size.',
    documented: 'Documented policy',
    documentedInclusive: 'Documented policy, credit-inclusive',
    documentedNet: 'Documented policy, monthly net (credit-free)',
    documentedRequest: 'Documented request',
    documentedTimesSlots: 'Documented times slots',
    emptyTitle: 'No modeled plan to value yet',
    fractionalBasis:
        'No instrument or stop is set, so risk is not rounded to whole contracts or capped by contract limits (the declared fractional basis).',
    freshStarts:
        'Both figures are fresh-start simulations: the documented policy runs your rulebook rule itself, and the payout-size optimum is the best request size on the same seed.',
    noPlans:
        'No plan you hold is modeled by the engine, so there is no expected net to compute.',
    optimum: 'Payout-size optimum',
    optimumInclusive: 'Payout-size optimum, credit-inclusive',
    optimumNet: 'Payout-size optimum, monthly net (credit-free)',
    optimumRequest: 'Optimum request',
    optimumTimesSlots: 'Optimum times slots',
    rank: '{rank} of {total}',
    rankDocumented: 'Rank, documented',
    rankOptimum: 'Rank, optimum',
    refusedTitle: 'Runs the engine refused',
    rulebookFailed:
        'The expected net could not be computed because your {sources} could not be loaded.',
    rulebookPending: 'The expected net waits for your {sources} to load.',
    run: {
        'account-from-state': 'From-state account value',
        'documented-run': 'Documented policy',
        'payout-size-optimum': 'Payout-size optimum',
        'plan-values': 'Fresh plan values',
        'portfolio-projection': 'Fresh-start projection',
        'retire-comparison': 'Retire comparison',
        'value-chain': 'Value chain',
    },
    startBasis: 'Fresh start',
} as const;
