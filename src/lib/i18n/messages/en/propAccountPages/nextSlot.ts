export const nextSlotPageMessages = {
    assumptions: {
        belowTable: 'Below the table you find everything that is used.',
        commission: 'Commission: {amount} per trade.',
        commissionZero:
            'Commission is not counted, so the figures are a bit too high.',
        evalMode: {
            ladder: 'a ladder',
            'max-risk': 'the most the plan allows',
        },
        evalSizing: 'Risk in the eval: {mode}.',
        funded: 'Funded: {risk} risk and {takeProfit} take profit per trade, up to {trades, select, 1 {1 trade} other {{trades} trades}} a day, {stopRule}.',
        label: 'Everything that is used',
        payoutRule:
            'Payouts ({sources}): {request} each, or the minimum of the firm if that is higher. At least {cushion} stays in the account ({minimumRule}: {minimumCushion}).',
        rebuyLag:
            'Days until you buy a new account: {days}, the average of your own accounts.',
        rebuyLagAssumed:
            'A lost account is replaced the same day, because you have not replaced one yet.',
        run: '{trials} simulations, up to {evalDays} eval days and {fundedDays} funded days.',
        stopRule: {
            'after-k-losses': 'stopping after a number of losses',
            'after-target': 'stopping at a profit target',
            'day-green': 'stopping once the day is in profit',
            'first-win': 'stopping after the first win',
            none: 'without a stop for the day',
        },
        strategy:
            'Your trades: {winRate} win rate, {rr}:1 reward to risk, up to {trades, select, 1 {1 trade} other {{trades} trades}} a day in the eval.',
    },
    before: {
        full: {
            detail: 'You already trade {used} of {limit} accounts a day. A copy group counts once. Stop with one first, or change the number in your rulebook.',
            title: 'No room for another account',
        },
        noCapacity: {
            detail: 'Fill in your rulebook how many accounts you can trade a day to see here whether there is room.',
            title: 'Your daily limit is not set',
        },
        room: {
            detail: 'You trade {used} of {limit} accounts a day. A copy group counts once.',
            title: 'Room for {count, plural, one {{count, number} more account} other {{count, number} more accounts}}',
        },
        title: 'Before you buy',
        unranked: {
            detail: 'For these firms it is not known when they move an account to live, or how many accounts they allow. Both can end your payouts earlier than calculated. Compare the figures below, and ask the firm about these two rules before you buy.',
            title: 'The plans are not ranked yet',
        },
    },
    columns: {
        allocatable: 'Accounts to buy',
        'batch-loss': 'Chance to lose your bankroll',
        'credit-free': 'Net without open payouts',
        'cycle-net': 'Net per cycle',
        'documented-net': 'Net per month',
        'documented-rank': 'Place with your payout amount',
        'free-slots': 'Accounts still allowed',
        margin: 'Margin',
        'no-payout': 'Chance of no payout',
        'optimum-bust': 'Lost with the best payout amount',
        'optimum-net': 'Net with the best payout amount',
        'optimum-rank': 'Place with the best payout amount',
        'optimum-request': 'Best payout amount',
        'per-screen-hour': 'Net per screen hour',
        plan: 'Plan',
        rank: 'Place',
        request: 'Your payout amount',
        size: 'Size',
    },
    engineFailed: 'Not all plans could be calculated',
    label: {
        documentedPolicy: 'Your rules',
        freshStart: 'New account',
        fullRequestOnly: 'Payouts of {amount}',
        lifetimeCap:
            'At most {payouts, select, 1 {1 payout} other {{payouts} payouts}}',
        liveTriggersNotChecked: 'Rules for going live not checked',
        noCountTrigger: 'No limit on the number of payouts',
        payoutSizeOptimum: 'Best payout amount',
        rebuyLagAssumed: 'New account on the same day',
        rebuyLagMeasured:
            'New account after {days, select, 1 {1 day} other {{days} days}}',
        retainedCushion: 'Keeps {amount} in the account',
        retainedCushionRaised:
            'Keeps {amount} in the account instead of {requested}',
        trials: '{trials} simulations',
    },
    lead: 'Which account to buy next.',
    listed: {
        all: 'All plans',
        description: 'What each plan earns on average with your rulebook.',
        others: 'Other plans',
    },
    loadFailed: 'This page could not be loaded',
    missingRequest: 'this plan was not calculated',
    needsHours:
        'Fill in your rulebook how many hours and accounts you trade to sort by net per screen hour.',
    note: {
        belowMinimumCushion:
            'You keep less than the {amount} your standard rules ask for ({rule}).',
        capacityLimited: 'You trade as many accounts a day as you can.',
        creditSensitive:
            'Counting only what is paid out, another payout amount is best.',
        evaluationsInFlight:
            '{count, plural, one {{evaluations} eval} other {{evaluations} evals}} on this plan may still become funded.',
        firmMinimum:
            'The minimum payout of the firm is {minimum}, more than your {requested}.',
        nonPositiveCycle: 'An attempt loses money on average.',
        nonPositiveMonthly: 'You earn nothing per month with this plan.',
        optimumDiffers:
            'The best payout amount is {optimum} instead of your {documented}. You then lose the account in {optimumBust} of the attempts, instead of {documentedBust} ({sizes} amounts compared).',
        optimumSame: 'Your payout amount of {amount} is the best one.',
        scaleGateNotMet:
            'Larger than you have at this firm, and you are not ready for that yet ({conditions} points left).',
        scaleThresholdsNotSet:
            'Larger than you have at this firm. Fill in your rulebook when you are ready for that.',
    },
    objective: {
        automatic:
            'Chosen automatically, because your bankroll is below the limit in your rulebook.',
        chosen: 'Chosen by you.',
        chosenOverAutomatic:
            'Chosen by you. Your rulebook would choose {objective}.',
        needsBankroll:
            'Fill in your bankroll first. Until then the list is sorted by net per month.',
        notApplied:
            'The list is now sorted by net per screen hour, so {objective} only decides when plans are equal.',
    },
    progress:
        '{computed} of {requested} plans calculated. The order can still change.',
    rankBy: 'Sort by',
    rankedTitle: 'Plans to buy',
    rankingBasis: {
        'cycle-cash': 'Sorted by net per cycle, then by net per month.',
        'monthly-net': 'Sorted by net per month.',
        'ruin-first':
            'Sorted by the chance to lose your bankroll, lowest first, then by net per month.',
        screenHour: 'Sorted by net per screen hour.',
    },
    rankOf: '{rank} of {total}',
    reason: {
        'cap-scope-unverified': 'Account limit unknown.',
        'live-trigger-discretionary': 'Can go live at any time.',
        'live-trigger-unverified': 'Move to live unknown.',
    },
    rowAssumptions: '{plan}: {sizing}; {labels}.',
    sizing: {
        'instrument-stop': 'With your instrument and stop',
        unsized: 'Without whole contracts',
    },
    transferNotes: 'When the firm moves this plan to live',
    wrongResult: 'the calculation gave no result',
} as const;
