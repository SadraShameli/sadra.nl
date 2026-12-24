export const propEnginePortfolioMessages = {
    assumptions: {
        bothPhases: '{evaluation} in the evaluation and {funded} funded',
        replayed:
            'Assumes the results and trade count of your replayed trades, {risk}, over {days} trading days.',
        rewardRisk: '{ratio} reward to risk',
        risk: '{risk} risk a trade',
        roomRisk: 'a risk that follows the room left',
        simulated:
            'Assumes a {winrate} win rate, {rewardRisk}, {risk}, up to {trades}, over {days} trading days.',
        thenRisk: '{first}, then {second}',
        tradesPerDay:
            '{count, plural, one {# trade a day} other {# trades a day}}',
    },
    buyingPolicy: {
        liveTransfer:
            'Each paid payout has a {hazard} chance to send the account live, which ends it here; money of a live account is not counted.',
        ownLimit:
            'Buying policy: open evaluations and funded accounts together stay within {limit}, the capacity you set. A purchase needs the evaluation fee plus the activation fee of every open evaluation, in cash and inside your budgets.',
        planLimit:
            'Buying policy: no capacity is set, so open evaluations and funded accounts together stay within {limit}, the number of funded accounts the plan allows. A purchase needs the evaluation fee plus the activation fee of every open evaluation, in cash and inside your budgets.',
    },
    purchaseOutlook: {
        atRisk: '{budget} a month does not cover the {needed} for the evaluation and activation within {days} days, so a pass is lost unless its window reaches into the next month.',
        limit: {
            bankroll: 'the {available} bankroll',
            'monthly-budget': '{available} a month',
            'round-budget': 'the {available} round budget',
        },
        nothing: {
            activation:
                'Nothing is bought: {limit} does not cover the {needed} activation, so a pass could never be activated.',
            evaluation:
                'Nothing is bought: {limit} does not cover the {needed} evaluation.',
            'evaluation-and-activation':
                'Nothing is bought: {limit} does not cover the {needed} for the evaluation and activation.',
        },
    },
    waitingLimit: {
        activation:
            'A passed account that is not activated within {sessions} sessions of the pass, the activation window of the firm, is lost with its fee.',
        'at-least':
            "A passed account can wait at least {days} days, from the firm's example. The firm names no limit, so it counts as lost with its fee after those {sessions} sessions.",
        idle: 'A passed account that waits {sessions} sessions, the idle limit of the firm, for a place or its activation money is lost with its fee.',
        kept: 'The firm lets you keep a passed account, so it waits without a limit for a place or its activation money.',
        none: 'The firm writes no activation window and no idle limit, so a passed account keeps waiting for a place or its activation money.',
    },
} as const;
