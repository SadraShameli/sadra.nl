export const propEngineEconomicsMessages = {
    attemptEv: {
        formula:
            'pass {pass} × funded value {fundedValue} − attempt cost {attemptCost} = {result}',
        formulaWithLiveTransfer:
            'pass {pass} × funded value {fundedValue} + live transfer cash per attempt {liveTransferCash} − attempt cost {attemptCost} = {result}',
        fundedValueToCost: 'funded value / attempt cost; net {ratio}',
    },
    disclosure: {
        'deterministic-illustration':
            'not a forecast: all payouts inside the cycle, constant multiple, no caps, no variance',
        'discrete-sawtooth':
            'the loss probability is a sawtooth in the attempt count; the minimum holds for every count from it up to the cap',
        'kelly-not-prop-sizing':
            'growth optimum for an irreplaceable bankroll; not the prop eval or funded sizing rule',
        'near-fresh-eval-approximation':
            'approximation, valid near a fresh eval',
        'no-payout-ignores-payout-size':
            'P(no payout from N attempts); ignores payout size',
        'one-payout-per-paying-account': 'one payout per paying account',
        'one-value-per-paying-attempt':
            'one value per paying attempt; cross-check only',
        'random-walk-approximation':
            'random-walk approximation with a fixed drawdown floor at the starting balance minus the drawdown, so a trailing or end-of-day drawdown is not modelled and the value is optimistic for it; it uses a flat risk per trade with no eval ladder, commissions or contract rounding, and a trade taken with less than one risk of cushion left still wins the full reward, where the simulation by default caps that trade to the remaining cushion, so the value is also optimistic when the drawdown is not a whole multiple of the risk or the reward:risk is not a whole number; it ignores the consistency rule, daily loss limit, daily profit cap, day-stop rule, trades per day and contract limits; the simulated pass rate and trades per pass stay authoritative',
        'rebuy-lag-not-priced':
            'the wait before a rebought eval starts is not priced in',
    },
    edgePlausibility: {
        becomes: '{compounded}, so {start} becomes {end}',
        compounded:
            'at {trades} trades per day over {days} trading days that compounds to {multiple}x',
        compoundedMoreThan:
            'at {trades} trades per day over {days} trading days that compounds to more than {multiple}x',
        compoundedTooLarge:
            'at {trades} trades per day over {days} trading days that compounds to a multiple too large to show',
        expectancy:
            '{level}: {expectancy}R per trade at {winrate}% and 1:{rr} (typical up to +{typical}R, strong up to +{strong}R).',
        kelly: 'Full Kelly would grow a bankroll {growth} per trade (information, not sizing; Kelly is not prop-firm sizing).',
        kellyWithPace:
            'Full Kelly would grow a bankroll {growth} per trade; {pace} (information, not sizing; Kelly is not prop-firm sizing).',
        level: {
            implausible: 'Implausible edge',
            'no-edge': 'No edge',
            strong: 'Strong edge',
            typical: 'Typical edge',
        },
        secondSource:
            "The trading skill's own numbers put this edge at {expectancy}.",
    },
    reason: {
        'above-cap': 'no attempt count up to the cap meets the loss target',
        'invalid-input': 'an input is missing, negative or out of range',
        'no-funded-value': 'the funded account has no positive expected value',
        'no-payout-chance': 'the chance of a payout is zero',
        'no-positive-edge': 'the expected net result is not positive',
        'threshold-not-set': 'no loss target is set',
        'too-few-attempts': 'too few ended attempts to measure it',
        unreachable: 'the target cannot be reached with these inputs',
        'zero-attempt-cost':
            'the attempt costs nothing, so there is no cost to compare with',
    },
    reasonWithLimits: {
        unsupportedRatio:
            'the exact walk only represents a reward:risk that is a fraction with a denominator of at most {denominator}, which covers every value with at most two decimals; round it to one decimal, such as 1.3 instead of 1.333, which also keeps the walk small enough to solve',
        walkGridTooLarge:
            'the reward:risk has too many decimals, or the target and drawdown span too many steps of the risk per trade, for the walk to solve exactly within its limits of {steps} solver steps and {cells} stored values; a reward:risk with fewer decimals, such as 2.4 instead of 2.37, shrinks the walk, and the simulated pass rate stays authoritative',
    },
    ruinFirstFallback: {
        'needs-bankroll':
            'Ruin first needs a known bankroll to price the chance a batch of attempts ends below zero, so this table ranks by monthly net until one is set',
        'no-attempt':
            'Your bankroll affords no attempt of any plan in this table, so ruin first fell back to monthly net',
        'no-positive-ev':
            'No plan in this table has EV per attempt above zero, so ruin first ranks none and the rows stay on monthly net',
        unpriced:
            'Your bankroll affords more attempts than a batch can be simulated for, so ruin first could not price the chance a batch ends below zero and fell back to monthly net',
    },
} as const;
