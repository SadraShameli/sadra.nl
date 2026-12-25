export const propEngineEconomicsMessages = {
    attemptEv: {
        formula:
            '{pass} chance to pass the eval × {fundedValue} of payouts − {attemptCost} of cost = {result}',
        formulaWithLiveTransfer:
            '{pass} chance to pass the eval × {fundedValue} of payouts + {liveTransferCash} from live − {attemptCost} of cost = {result}',
        fundedValueToCost: '{ratio} for each $1 of cost',
    },
    disclosure: {
        'deterministic-illustration': 'an example, not a forecast',
        'discrete-sawtooth': 'the least number of attempts that is safe enough',
        'kelly-not-prop-sizing':
            'Kelly is for your own money, not for prop accounts',
        'near-fresh-eval-approximation': 'an estimate, best for a new eval',
        'no-payout-ignores-payout-size': 'does not look at the size of payouts',
        'one-payout-per-paying-account': 'one payout per account',
        'one-value-per-paying-attempt': 'only to compare with',
        'random-walk-approximation':
            'quick estimate that leaves out the ladder, the daily limits and the consistency rule, and takes a fixed drawdown limit; trust the simulation more',
        'rebuy-lag-not-priced': 'the days until a new eval are not counted',
    },
    edgePlausibility: {
        becomes: '{compounded}, so {start} would become {end}',
        compounded:
            'with {trades, select, 1 {1 trade} other {{trades} trades}} a day for {days} trading days it becomes {multiple}×',
        compoundedMoreThan:
            'with {trades, select, 1 {1 trade} other {{trades} trades}} a day for {days} trading days it becomes more than {multiple}×',
        compoundedTooLarge:
            'with {trades, select, 1 {1 trade} other {{trades} trades}} a day for {days} trading days it becomes too large to show',
        expectancy:
            '{level}: {expectancy}R per trade with a win rate of {winrate}% and {rr}:1 (normal is up to +{typical}R, strong up to +{strong}R).',
        kelly: 'Kelly would grow your own money by {growth} per trade.',
        kellyWithPace:
            'Kelly would grow your own money by {growth} per trade; {pace}.',
        level: {
            implausible: 'Too good to be true',
            'no-edge': 'You lose money',
            strong: 'Strong',
            typical: 'Normal',
        },
        secondSource: 'With the standard rules it would be {expectancy}.',
    },
    reason: {
        'above-cap':
            'no number of attempts keeps the chance of a loss low enough',
        'invalid-input': 'a figure is missing or not possible',
        'no-funded-value': 'a funded account earns nothing',
        'no-payout-chance': 'there is no chance of a payout',
        'no-positive-edge': 'you lose money on average',
        'threshold-not-set':
            'you did not fill in which chance of a loss you accept',
        'too-few-attempts': 'too few attempts have ended',
        unreachable: 'this is not possible with these inputs',
        'zero-attempt-cost': 'the attempt costs nothing',
    },
    reasonWithLimits: {
        unsupportedRatio:
            'use a reward to risk with one decimal, such as 1.3 instead of 1.333',
        walkGridTooLarge:
            'this takes too long to calculate; use a reward to risk with fewer decimals, such as 2.4 instead of 2.37',
    },
    ruinFirstFallback: {
        'needs-bankroll':
            'Fill in your bankroll to use “Survive first”. Until then the table is sorted by net per month.',
        'no-attempt':
            'Your bankroll is too small for one attempt, so the table is sorted by net per month.',
        'no-positive-ev':
            'No plan here earns money per attempt, so they stand in order of net per month.',
        unpriced:
            'Your bankroll buys too many attempts to calculate, so the table is sorted by net per month.',
    },
} as const;
