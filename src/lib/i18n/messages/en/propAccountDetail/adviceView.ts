export const accountDetailAdviceViewMessages = {
    assumes: {
        flatRisk:
            'Not the value at the top: here you take the same risk on every trade, also in the new eval after you lose the account.',
        newAccount: 'For a new account, not for this one.',
        payoutAmount:
            'Not the value at the top: here you ask for another payout amount.',
    },
    bestPayoutSize:
        'Best payout amount {size}{sensitivity, select, sensitive { (another amount is best when you count only what you receive)} other {}}.',
    cap: {
        balanceShare:
            'At most {share} of the profit: {amount}{limits, select, yes { (this holds you back)} other {}}',
        remainingPayouts:
            '{count, plural, one {{count, number} payout} other {{count, number} payouts}} left',
        request:
            'At most {amount} per payout{limits, select, yes { (this holds you back)} other {}}',
    },
    dp: {
        assumedPlacement:
            'Calculated with {instrument} and a stop of {stop} points, not with what you entered above.',
        eligible: 'This can be calculated for the plan.',
        hidden: '{count, plural, one {{count, number} calculation} other {{count, number} calculations}} with other settings not shown.',
        intendedRisk: 'Trade {trade}: {risk}',
        noGateRun: '{reason}, so there is nothing to check',
        notEligible: 'This cannot be calculated for the plan.',
        notEligibleBecause: 'This cannot be calculated for the plan: {reason}',
        notStored: 'the check was not saved',
        notValidated:
            'Not checked: {reason}. Follow your own rules, not these figures.',
        placedRisk: 'Trade {trade}: {risk}, in whole contracts {placed}',
        recorded:
            'Saved on {date} without a result ({objective}; {solver}, {config})',
        rungAtState: 'Now',
        rungsDown:
            '{count, plural, one {After {count, number} loss} other {After {count, number} losses}}',
        rungsUp:
            '{count, plural, one {After {count, number} win} other {After {count, number} wins}}',
        samplesUnavailable: 'Not shown: {reason}.',
        solved: 'Calculated on {date} in {seconds} s ({objective}; {solver}, {config})',
        stage: {
            eval: 'Risk per eval trade, after each loss',
            funded: 'Risk per funded trade, after each loss',
        },
        stale: {
            'newer-payout':
                'You had a payout after this, so your balance may be lower now.',
            'newer-snapshot': 'You entered a newer balance after this.',
            'plan-rules-changed': 'The rules of the plan changed after this.',
            'solver-version-changed':
                'The way it is calculated changed after this.',
        },
        unstoredPlacement:
            'Calculated with another instrument and stop than you entered above.',
        validated: 'Checked.',
        validatedBy: 'Checked ({reference}).',
        value: {
            'after-loss':
                'After a loss{risk, select, none {} other { at {risk}}}: value {value}{adjusted, select, none {} other { (rate-adjusted {adjusted})}}',
            'after-win':
                'After a win{risk, select, none {} other { at {risk}}}: value {value}{adjusted, select, none {} other { (rate-adjusted {adjusted})}}',
            candidate:
                'Candidate risk{risk, select, none {} other { {risk}}}: value {value}{adjusted, select, none {} other { (rate-adjusted {adjusted})}}',
            current:
                'Your state: value {value}{adjusted, select, none {} other { (rate-adjusted {adjusted})}}',
        },
        valuesHidden: 'Values are shown once this is checked.',
    },
    emptyConsistency:
        'No trade fits the consistency rule today. You may trade, but your payout then comes later.',
    emptyNoTrade: 'You cannot take a trade today.',
    figure: {
        bustRate: 'Chance to lose the account',
        cashFromHere: 'Expected from now on',
        costPerFunded: 'Cost per funded account',
        creditFreeCash: 'Paid out from now on',
        creditFreeMonthlyNet: 'Paid out per month',
        daysToFunded: 'Days until funded',
        freshPassRate: 'Chance to pass, new eval',
        monthlyNet: 'Net per month',
        monthlyNetExpected: 'Expected per month',
        passRate: 'Chance to pass',
        realizedCash: 'Paid out from now on',
        realizedMonthlyNet: 'Paid out per month',
        remainingCost: 'Cost until funded, from now on',
        sessionsToPayout: 'Days until the first payout',
    },
    firmMinimum:
        'The minimum of the firm is {minimum}, more than your {requested}.',
    fundedRefusal: {
        'ladder-rung-below-one-contract':
            'One of the risks is too small for one contract at this stop.',
        'no-candidates': 'There is nothing to compare for this plan and stop.',
        'percent-needs-stop': 'Choose an instrument and a stop first.',
    },
    headline: '{rule}, with your balance of {date}.',
    ladder: {
        certainPass:
            'Every simulated attempt passed, but that does not mean that yours surely will.',
        fastest: 'Fastest ladder: {ladder}.',
        fastestFromState: 'Fastest ladder from now on: {ladder}.',
        freshAttempt:
            'A new eval: {passRate} chance to pass, {passDays} days when it passes, {failDays} days when it fails.',
        noneScored: 'No ladder could be compared.',
        recorded:
            'From {date, select, none {an earlier calculation} other {your calculation of {date}}}: {ladder}. {passRate} chance to pass, {days} days, {cost} per funded account.',
        recordedStale: 'This result is out of date.',
    },
    limitName: {
        'ceiling-cap': 'Profit to stop at',
        'consistency-cap': 'Consistency rule',
        'cushion-cap': 'All that is left of your cushion',
        'daily-loss-cap': 'Daily loss limit',
        'daily-profit-cap': 'Profit to stop at',
        'no-cushion': 'No cushion left',
        'personal-cap': 'Your own limit',
        'remaining-target-cap': 'Left to the profit target',
    },
    limits: {
        both: 'Counts your own limits: you stop for the day at {loss} loss or {profit} profit.',
        ladder: 'The ladder is made smaller to stay within your limits.',
        loss: 'Counts your own limit: you stop for the day at {loss} loss.',
        profit: 'Counts your own limit: you stop for the day at {profit} profit.',
    },
    nextPayout: {
        expected:
            '{sessions} trading days until the first payout {among} ({evidence}).',
        statement: '{statement} ({evidence}).',
    },
    optimumLabel: {
        ownRequest: '{source}: your payout amount {amount}',
    },
    ownPayoutRequest: 'Your payout amount {amount}.',
    payout: {
        notEligible: 'No payout yet. {reason}',
        request: 'Ask for {amount}; {cushion} stays in the account ({basis}).',
        unreachable: 'With your rules this payout is not possible.',
        waitCalendarDays:
            'Wait {count, plural, one {{count, number} more day} other {{count, number} more days}}.',
        waitNoEstimate: 'It is not known how long you have to wait.',
        waitProfit: 'You need {amount} more profit.',
        waitQualifyingDays:
            'You need {count, plural, one {{count, number} more payout day} other {{count, number} more payout days}}.',
    },
    simulations:
        '{trials} simulations{seed, select, none {} other { (number {seed})}}.',
    source: {
        documented: 'Your rules',
        'dp-at-state': 'Best risk per trade, from now on',
        'funded-sweep-fresh': 'Funded trading, new account',
        'funded-sweep-from-state': 'Funded trading, from now on',
        'ladder-search-fresh': 'Best ladder, new account',
        'ladder-search-from-state': 'Best ladder, from now on',
        'ledger-recorded-ladder': 'Ladder found earlier',
        'next-payout-projection': 'Next payout',
        'payout-size-sweep': 'Payout amounts compared',
    },
    uncertain: '{value} ± {standardError}',
    winner: {
        belowOneContract:
            'Best: {candidate}, {risk} with a cushion of {cushion}. That is too small for one {symbol} contract with a stop of {stop} points.',
        contracts:
            'Best: {candidate}, {risk} with a cushion of {cushion}. That is {count, plural, one {{count, number} {symbol} contract} other {{count, number} {symbol} contracts}} ({contractRisk}) with a stop of {stop} points.',
        plain: 'Best: {candidate}, {risk} with a cushion of {cushion}.',
    },
} as const;
