export const payoutGateMessages = {
    blocked: {
        'account-concluded':
            'the account has already concluded (the lifetime payout limit is reached)',
        'below-full-request':
            'the ladder step affords less than the full requested amount',
        'below-min-payout-profit':
            'the account has not reached the minimum payout profit yet',
        'below-min-request':
            'the withdrawable amount is below the plan minimum request',
        'day-gate-not-met':
            'the day gate since the last pass or payout has not been met yet',
        'early-withdrawal-below-floor':
            'a one-time early withdrawal would put the balance at or below the floor',
        'early-withdrawal-below-minimum':
            'a one-time early withdrawal would be below its own minimum',
        'funded-consistency':
            'the funded consistency rule is currently violated',
        'ladder-exhausted': 'every payout-ladder step has already been used',
        'ladder-step-unaffordable':
            'the current ladder step cannot afford this request',
        'lifetime-dollar-cap-reached':
            'the lifetime payout dollar cap has been reached',
        'nothing-withdrawable':
            'nothing is withdrawable above the retained cushion',
    },
    cleared: {
        'account-concluded':
            'the account is still open (the lifetime payout limit is not reached)',
        'below-full-request':
            'the ladder step affords the full requested amount',
        'below-min-payout-profit':
            'the account has reached the minimum payout profit',
        'below-min-request':
            'the withdrawable amount meets the plan minimum request',
        'day-gate-not-met': 'the day gate since the last pass or payout is met',
        'early-withdrawal-below-floor':
            'no one-time early withdrawal puts the balance at or below the floor',
        'early-withdrawal-below-minimum':
            'no one-time early withdrawal falls below its own minimum',
        'funded-consistency': 'the funded consistency rule is met',
        'ladder-exhausted': 'a payout-ladder step is still available',
        'ladder-step-unaffordable':
            'the current ladder step can afford this request',
        'lifetime-dollar-cap-reached':
            'the lifetime payout dollar cap is not reached',
        'nothing-withdrawable':
            'there is an amount withdrawable above the retained cushion',
    },
    step: {
        cleared: 'cleared: {gate}',
        count: '{gate}: {countText} {count, plural, one {more} other {mores}}',
        days: '{gate}: {countText} {count, plural, one {day} other {days}} left',
        dollars: '{gate}: {amount} left',
    },
    wait: {
        calendarDays:
            'wait: {countText} {count, plural, one {calendar day} other {calendar days}}',
        never: 'wait: no further profit or time reaches this payout',
        noClosedForm: 'wait: more profit or time (no closed-form estimate)',
        profit: 'wait: {amount} more profit',
        qualifyingDays:
            'wait: {countText} {count, plural, one {qualifying day} other {qualifying days}}',
    },
    wouldTriggerLive:
        'this payout would trigger a live-account transition ({trigger})',
} as const;

export const payoutPlannerMessages = {
    assumptions: {
        lead: 'Behind the readiness, the path and the sweep: funded risk {risk} and take profit {takeProfit} per trade, win rate {winrate}, reward-to-risk {ratio}, up to {trades} trades a day, retained cushion {cushion}, {trials} trials, seed {seed}, {horizon}-day funded horizon.',
        title: 'Assumptions',
    },
    fixField: 'Fix the highlighted field to see the readiness.',
    input: {
        balance: 'Balance ($)',
        balanceAtLastPayout: 'Balance at the last payout ($)',
        balanceAtLastPayoutInfo:
            'The balance right after the last payout left the account. This plan counts the profit since then.',
        balanceInvalid: 'Enter a positive balance in dollars.',
        cycleBestDay: 'Best day this payout cycle ($)',
        cycleBestDayInfo:
            'The profit of your best day since the last payout, or since the account was funded. This plan limits how much of the profit one day may be.',
        cycleBestDayInvalid:
            'Enter the profit of the best day in dollars, 0 or more.',
        firstFundedTradeOn: 'First funded trade date',
        floor: 'Floor at the last payout ($, optional)',
        floorInvalid:
            'Enter a positive floor balance in dollars, or leave it blank.',
        lastPayoutOn: 'Last payout date (optional)',
        lastPayoutOnNeeded: 'Last payout date',
        payoutsTaken: 'Payouts taken',
        payoutsTakenInvalid: 'Enter a whole number of payouts taken.',
        peak: 'Peak balance ($, optional)',
        peakInvalid:
            'Enter a positive peak balance in dollars, or leave it blank.',
        qualifyingDays: 'Qualifying days',
        qualifyingDaysInfo:
            "Qualifying days since your last payout, counted toward the plan's payout day gate.",
        qualifyingDaysInvalid: 'Enter a whole number of qualifying days.',
        requestSize: 'Requested payout size ($)',
        requestSizeInvalid:
            'Enter a positive requested payout size in dollars.',
        title: 'Account',
    },
    missingInput: {
        'balance-at-last-payout':
            'Enter the balance at the last payout. This plan counts the profit since that payout, so without it there is no verdict and no size.',
        'cycle-best-day-profit':
            'Enter the best day of this payout cycle. This plan limits how much of the profit one day may be, so without it there is no verdict and no size.',
        'first-funded-trade-on':
            'Enter the date of the first funded trade. This plan counts the days to a payout from it, so without it there is no verdict and no size.',
        'last-payout-on':
            'Enter the date of the last payout. This plan counts the days to the next payout from it, so without it there is no verdict and no size.',
    },
    outlook: {
        daysToPayout: 'Expected days to the next payout',
        daysToPayoutAmongPaying:
            'Expected days to the next payout {amongPaying}',
        inDays: '{days} days',
        inputFirst:
            'Fill in the field named under Readiness to see the path to payout.',
        lostBeforePayout: 'P(account lost before the next payout)',
        notApplicable: 'not applicable',
        pastPayoutsNotCounted:
            'Payouts you already took are not counted: the outlook simulations start from $0 paid toward this trigger, so an account that has paid out before reaches it sooner than shown. Compare the trigger with your own payout history.',
        snapshotFirst: 'Fix the snapshot above to see the path to payout.',
        title: 'Path to payout',
    },
    peakAssumed:
        'No peak balance was entered, so the current balance is assumed to be the peak, the most generous trailing-drawdown state.',
    readiness: {
        belowCushionRule: 'This is below {minimum}: your rulebook waives it.',
        cushionKept: 'Minimum cushion kept: {amount} ({basis})',
        firmMinimum: 'firm minimum {minimum} is above your {requested} request',
        liveTriggersNotChecked:
            "Live triggers are not checked here: this planner does not know how many payouts your accounts at the firm have been paid, so a payout that moves an account live is not flagged. Compare the firm's live-transition rule with your own payout history before you request.",
        maximum: 'Maximum withdrawable above the cushion: {amount}',
        maximumInfo:
            'A ceiling, not a recommendation: draining it is the mid-size danger zone.',
        maximumTitle: 'Maximum withdrawable',
        netAfterSplit: 'Net after the payout split on {amount}',
        payoutRequest: 'Payout request',
        simStayCeiling:
            "This planner's simulations send an account live once the payouts it receives, counted after the profit split, reach {limit} ({source}, fetched {date}), and the payout that reaches it is still paid, so a withdrawal size it favors can cross it. The size you type here is not checked against this trigger. Keep your total paid below it to stay simulated. The firm may count gross payouts rather than what you receive after the split and fees, which would put the ceiling lower in what you receive. This tool cannot subtract your past payouts, so compare the trigger with your own payout history.",
        title: 'Readiness',
        unreadable: 'The snapshot could not be rebuilt: {reason}',
    },
    rulebookFailed:
        'Your rulebook could not be loaded, so no payout figures are shown.',
    stake: {
        continueNow: 'Continue: {amount}',
        difference:
            'Difference (request now minus continue): {amount}, {verdict}',
        noise: {
            'beyond-noise': 'beyond simulation noise',
            unknown: 'noise level unknown',
            'within-noise':
                'within simulation noise: not a verdict on whether to request now',
        },
        notModeled: {
            'live-not-modeled':
                'Request now vs continue trading is not modeled for a live account.',
        },
        requestedNow:
            'Requested now: {requested} (you receive {received} after the split)',
        requestNow: 'Request now: {amount}',
        title: 'Request now vs continue trading',
        titleWithCredit: 'Request now vs continue trading (credit-inclusive)',
    },
    stored: {
        cumulativePayout: 'Payouts received',
        cushion: 'Your retained cushion',
        dailyLoss: 'Your daily loss limit',
        dailyProfit: 'Your daily profit cap',
        floor: 'Drawdown floor',
        highestEod: 'Highest end-of-day balance',
        highestIntraday: 'Highest intraday balance',
        info: 'The planner uses these figures of your saved account next to the fields above.',
        maxRisk: 'Your risk per trade cap',
        maxTrades: 'Your trades a day cap',
        remove: 'Use the fields only',
        snapshot: 'Snapshot',
        title: 'From your account',
    },
    sweep: {
        basis: 'Simulated from a fresh account at your rulebook strategy; it does not use the balance, peak or payouts taken entered above.',
        bustProbability: 'Bust probability (± SE)',
        caption:
            'Payout-size sweep: simulated request sizes with their monthly net and bust probability',
        covers: 'covers {sizes}',
        creditFree: 'Credit-free net/mo (± SE)',
        creditInclusive: 'Credit-inclusive net/mo (± SE)',
        creditSensitive:
            'The credit-free ranking prefers a different size, so this optimum depends on the end-of-horizon credit.',
        firmMinimum: 'firm minimum {minimum} is above the {requested} size',
        firmMinimumEntry:
            'firm minimum {minimum} is above your {requested} entry',
        hazardRanking:
            "The engine optimum row is chosen at this hazard: a smaller request size means more paid payouts and so more transfer chances. The share of runs sent live above is the engine optimum row's.",
        higherBust:
            'The engine optimum has a higher bust probability than the documented rule: a higher monthly mean is not a recommendation.',
        midSize:
            'Mid-size requests ({from} to {to}) keep the balance pinned near the retained cushion and carried very high bust rates in the historical sweep.',
        offGrid:
            'The documented request size of {size} is not on the sweep grid.',
        optimum:
            'Engine optimum: {size} at {net} a month credit-inclusive and {bust} bust probability, against {documentedSize} at {documentedNet} a month credit-inclusive and {documentedBust} bust probability at the documented size.',
        optimumIsDocumented:
            'The engine optimum is the documented request size.',
        outsideSafeBand: 'Outside the safe band',
        ranking:
            'Engine optimum, not advice: ranked on credit-inclusive expected monthly net (the horizon credit is one bounded end-of-horizon payout, T32); the credit-free realized monthly net is shown alongside.',
        requestSize: 'Request size',
        sentLive: 'Sent live',
        tag: {
            documented: 'Documented rule',
            optimum: 'Engine optimum',
        },
        title: 'Payout-size sweep',
        triggerRanking:
            "The engine optimum row is chosen with this trigger in force: the request size changes how fast payouts add up to the cumulative amount, so each size sends a different share of runs live. The sent-live column shows each size's share.",
        withinNoise:
            'The engine optimum is within simulation noise of the documented size: treat the two as the same size.',
        yourSize: 'Your entered size: {size}',
        yourSizeEffective: 'Your entered size: {size} (effective {effective})',
    },
} as const;
