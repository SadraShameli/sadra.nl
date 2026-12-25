export const propEnginePortfolioMessages = {
    assumptions: {
        bothPhases: '{evaluation} in the eval and {funded} when funded',
        replayed:
            'Uses your own trades again, {risk}, for {days} trading days.',
        rewardRisk: 'a reward to risk of {ratio}',
        risk: '{risk} risk a trade',
        roomRisk: 'a risk that moves with your cushion',
        simulated:
            'With a win rate of {winrate}, {rewardRisk}, {risk} and up to {trades}, for {days} trading days.',
        thenRisk: '{first}, then {second}',
        tradesPerDay:
            '{count, plural, one {# trade a day} other {# trades a day}}',
    },
    buyingPolicy: {
        liveTransfer:
            'After each payout the chance to go live is {hazard}. Money from live accounts is not counted.',
        ownLimit:
            'You hold at most {limit} at once, evals included, and buy a new one when you can also pay for its activation.',
        planLimit:
            'You hold at most {limit} at once, the most this plan allows, and buy a new one when you can also pay for its activation.',
    },
    purchaseOutlook: {
        atRisk: '{budget} a month is less than the {needed} for an eval and its activation within {days} days, so you can lose an eval that you passed.',
        limit: {
            bankroll: 'your bankroll of {available}',
            'monthly-budget': '{available} a month',
            'round-budget': 'the budget of {available}',
        },
        nothing: {
            activation:
                'Nothing is bought: {limit} is less than the activation of {needed}.',
            evaluation:
                'Nothing is bought: {limit} is less than the eval of {needed}.',
            'evaluation-and-activation':
                'Nothing is bought: {limit} is less than the {needed} for the eval and its activation.',
        },
    },
    waitingLimit: {
        activation:
            'After you pass the eval, you have {sessions} trading days to activate the account.',
        'at-least':
            'After you pass the eval, you can wait at least {days} days ({sessions} trading days) with the activation.',
        idle: 'After you pass the eval, you lose the account when it is not used for {sessions} trading days.',
        kept: 'You can keep an eval that you passed as long as you want.',
        none: 'The firm does not say how long you can wait with the activation.',
    },
} as const;
