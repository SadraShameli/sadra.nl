export const nextSlotPageMessages = {
    assumptions: {
        commission: 'Commission is {amount} per round trip.',
        commissionZero: 'Commission is zero, which is optimistic.',
        evalMode: {
            ladder: 'ladder',
            'max-risk': 'max-risk',
        },
        evalSizing: 'Evaluation sizing from your rulebook: {mode}.',
        funded: 'Funded phase from your rulebook: {risk} risked and {takeProfit} take profit per trade, up to {trades} trades per day, stop rule {stopRule}.',
        label: 'Assumptions',
        payoutRule:
            "Payout rule (from {sources}): your rulebook requests {request} as a full request only, with a retained cushion of at least {cushion} and never below the plan''s own floor; a plan whose firm minimum is above the request runs at that minimum, and {minimumRule} is {minimumCushion}.",
        rebuyLag:
            'Every plan, held or not, runs with the same rebuy lag of {days} days, the sample-weighted average measured across your plans.',
        rebuyLagAssumed:
            'Every plan runs with an assumed rebuy lag of 0 days, which is optimistic: you have no measured replacement yet.',
        run: 'Every run simulates {trials} trials with seed {seed}, up to {evalDays} evaluation days and a {fundedDays} day funded horizon.',
        stopRule: {
            'after-k-losses': 'after-k-losses',
            'after-target': 'after-target',
            'day-green': 'day-green',
            'first-win': 'first-win',
            none: 'none',
        },
        strategy:
            'Strategy from your rulebook: {winRate} win rate, {rr} to 1 reward to risk, up to {trades} trades per day in evaluations.',
    },
    capacity:
        'Capacity: {used} of {limit} daily accounts in use (a copy group counts once), {remaining} left.',
    columns: {
        allocatable: 'Slots to fill',
        'batch-loss': 'Batch loss risk at your bankroll',
        'credit-free': 'Documented, credit-free',
        'cycle-net': 'Cycle net',
        'documented-net': 'Documented monthly net, credit-inclusive',
        'documented-rank': 'Rank, documented',
        'free-slots': 'Free slots',
        'no-payout': 'P(no payout) per attempt',
        'optimum-bust':
            'Funded bust at the optimum, share of all simulated attempts',
        'optimum-net': 'Payout-size optimum, credit-inclusive',
        'optimum-rank': 'Rank, optimum',
        'optimum-request': 'Optimum request',
        'per-screen-hour': 'Net per screen hour',
        plan: 'Plan',
        'plan-reason': 'Plan reason',
        rank: 'Rank',
        request: 'Documented request',
    },
    controls: {
        label: 'Ranking controls',
        objective: 'Objective',
        screenHour: 'Net per screen hour',
        sortBy: 'Sort by',
    },
    emptyDescription: 'Every plan is listed below with its reason.',
    emptyTitle: 'No plan to rank',
    engineFailed: 'The engine runs could not be completed',
    label: {
        documentedPolicy: 'Documented policy',
        freshStart: 'Fresh start',
        fullRequestOnly: 'Full request only at {amount}',
        lifetimeCap: 'Lifetime payout cap {payouts} (verified count trigger)',
        liveTriggersNotChecked: 'Live triggers not checked (optimistic)',
        noCountTrigger: 'No live count trigger (verified)',
        payoutSizeOptimum: 'Payout-size optimum',
        rebuyLagAssumed: 'Rebuy lag 0 days (assumed, optimistic)',
        rebuyLagMeasured: 'Rebuy lag {days} days (measured across your plans)',
        retainedCushion: 'Retained cushion {amount} (engine-resolved)',
        retainedCushionRaised:
            'Retained cushion {amount} (engine-resolved from {requested} requested)',
        trials: '{trials} trials',
    },
    lead: 'Which plan to buy next, ranked by modeled monthly net per slot under your documented payout rule, with the payout-size optimum beside it. Firms with unverified caps or live triggers are listed, never ranked.',
    listed: {
        badge: 'Unverified',
        excluded: {
            description: 'Plans left out of the ranking, each with its reason.',
            title: 'Excluded',
        },
        pending: {
            description: 'Plans whose engine run has not finished.',
            title: 'Still computing',
        },
        refused: {
            description: 'Plans the engine refused, or whose run failed.',
            title: 'Not rankable',
        },
        unverified: {
            description:
                'A firm with an unverified cap scope or live trigger is listed here with its optimistic figures and never ranked.',
            title: 'Listed, not ranked: unverified',
        },
        why: 'Why {firm} is unverified',
    },
    loadFailed: 'Next slot could not be loaded',
    metaDescription:
        'Which prop plan to buy next, ranked by modeled monthly net per slot within your verified account caps.',
    metaTitle: 'Next slot',
    missingRequest: 'no engine request was built for this plan',
    note: {
        belowMinimumCushion: 'Retained cushion is below {rule} of {amount}.',
        capacityLimited: 'Limited by your daily account capacity.',
        creditSensitive:
            'The payout-size optimum is credit sensitive: the credit-free figures would choose another request size.',
        evaluationsInFlight:
            '{count, plural, one {{evaluations} evaluation} other {{evaluations} evaluations}} in progress on this plan may convert to funded slots.',
        firmMinimum:
            'Firm minimum {minimum} is above your {requested} request, so this plan runs at its minimum.',
        nonPositiveCycle: 'Expected value per attempt is not positive.',
        nonPositiveMonthly:
            'The credit-inclusive monthly net is not positive even though the cycle net is above zero, so no slots are filled.',
        optimumDiffers:
            'The optimum asks {optimum} instead of the documented {documented}: it ends in a funded bust in {optimumBust} of all simulated attempts over {sizes} sizes tried, against {documentedBust} of all simulated attempts at the documented request.',
        optimumSame:
            'The optimum asks the same {amount} request as the documented rule.',
        scaleGateNotMet:
            'A larger size than you hold at this firm: scale gate not met ({conditions} unmet).',
        scaleThresholdsNotSet:
            'A larger size than you hold at this firm: sample thresholds not set.',
    },
    objective: {
        automatic:
            'Chosen automatically: your available bankroll is below your objective threshold. Pick another objective here to override it.',
        chosen: 'Chosen by you.',
        chosenOverAutomatic:
            'Chosen by you. Your bankroll would choose {objective} automatically.',
        needsBankroll:
            'Ruin first needs a recorded bankroll to measure the batch loss risk, and no bankroll deposits are recorded, so this ranking stays on monthly net.',
        notApplied:
            'The {objective} objective above is not applied to the order while the table is sorted by net per screen hour, which follows the monthly net; it only breaks ties.',
    },
    progress: {
        detail: 'Plans join the ranking as their runs finish, so ranks, the payout-policy sensitive marks and the slots to fill can still change.',
        title: 'Provisional ranking: {computed} of {requested} engine runs done.',
    },
    rankedTitle: 'Ranked',
    rankingBasis: {
        'cycle-cash':
            'Ranked by the cycle net (expected net per attempt), then by the credit-inclusive monthly net; the credit-free monthly figure is shown beside it.',
        'monthly-net':
            'Ranked by the credit-inclusive monthly net, the figure the command line ranks by; the credit-free figure is shown beside it.',
        'ruin-first':
            'Ranked by the batch loss risk, lowest first, with plans whose cycle net is not positive last, then by the credit-inclusive monthly net; the credit-free figure is shown beside it.',
        screenHour:
            'Ranked by net per screen hour, built from the credit-inclusive monthly net; the credit-free figure is shown beside it.',
    },
    rankOf: '{rank} of {total}',
    rowAssumptions: '{plan}: {sizing}; {labels}.',
    sizing: {
        'instrument-stop': 'Sized at the policy instrument and stop',
        unsized: 'Unsized, optimistic',
    },
    sort: {
        hour: 'Ranked by net per screen hour (monthly net times accounts per session, over trading days times session hours per day). Every plan uses the same hours, so this order equals the monthly net order. The documented and optimum ranks stay on monthly net, and the objective only breaks ties.',
        needsHours:
            'Set accounts per session and session hours per day in your rulebook to sort by dollars per screen hour.',
        objective: 'Ranked by the objective above.',
    },
    title: 'Next slot',
    transferNotes:
        'Live-transfer and payout-trigger assumptions behind this plan',
    wrongResult: 'the engine answered with a result of the wrong kind',
} as const;
