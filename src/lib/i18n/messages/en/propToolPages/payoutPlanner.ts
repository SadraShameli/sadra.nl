export const payoutGateMessages = {
    blocked: {
        'account-concluded': 'the account has paid out all it can',
        'below-full-request': 'you can take out less than you ask for',
        'below-min-payout-profit': 'the profit is still too low for a payout',
        'below-min-request':
            'what you can take out is below the minimum of the plan',
        'day-gate-not-met': 'you need more days before the next payout',
        'early-withdrawal-below-floor':
            'an early withdrawal would bring the balance to the drawdown limit',
        'early-withdrawal-below-minimum':
            'an early withdrawal would be below its minimum',
        'funded-consistency':
            'one day has too large a part of the profit (consistency rule)',
        'ladder-exhausted': 'all payouts of this plan are used',
        'ladder-step-unaffordable':
            'the plan does not allow this amount for this payout',
        'lifetime-dollar-cap-reached':
            'the account has paid out the maximum amount',
        'nothing-withdrawable': 'there is nothing above the cushion you keep',
    },
    cleared: {
        'account-concluded': 'the account can still pay out',
        'below-full-request': 'you can take out what you ask for',
        'below-min-payout-profit': 'the profit is high enough',
        'below-min-request': 'the amount is above the minimum of the plan',
        'day-gate-not-met': 'you have enough days',
        'early-withdrawal-below-floor':
            'the balance stays above the drawdown limit',
        'early-withdrawal-below-minimum':
            'an early withdrawal is above its minimum',
        'funded-consistency': 'the consistency rule is met',
        'ladder-exhausted': 'there are payouts left',
        'ladder-step-unaffordable': 'the plan allows this amount',
        'lifetime-dollar-cap-reached': 'the maximum amount is not reached',
        'nothing-withdrawable': 'there is money above the cushion you keep',
    },
    step: {
        cleared: 'Done: {gate}',
        count: '{gate}: {countText} {count, plural, one {more} other {more}}',
        days: '{gate}: {countText} {count, plural, one {day} other {days}} left',
        dollars: '{gate}: {amount} more needed',
    },
    wait: {
        calendarDays:
            'Wait {countText} {count, plural, one {calendar day} other {calendar days}}',
        never: 'This payout is no longer possible',
        noClosedForm: 'Needs more profit or time',
        profit: 'Needs {amount} more profit',
        qualifyingDays:
            'Needs {countText} more {count, plural, one {payout day} other {payout days}}',
    },
    wouldTriggerLive: 'this payout would move the account to live ({trigger})',
} as const;

export const payoutPlannerMessages = {
    assumptions: {
        lead: 'Risk {risk}, take profit {takeProfit}, win rate {winrate}, reward to risk {ratio}, up to {trades, select, 1 {1 trade} other {{trades} trades}} a day, cushion {cushion}, {trials} simulations of {horizon} days (number {seed}).',
        title: 'What is used',
    },
    fixField: 'Correct the marked field to see the result.',
    input: {
        balance: 'Balance ($)',
        balanceAtLastPayout: 'Balance after the last payout ($)',
        balanceAtLastPayoutInfo:
            'This plan counts the profit you made since then.',
        balanceInvalid: 'Enter a balance above 0.',
        cycleBestDay: 'Best day since the last payout ($)',
        cycleBestDayInfo:
            'This plan limits how much of the profit may come from one day.',
        cycleBestDayInvalid: 'Enter an amount of 0 or more.',
        firstFundedTradeOn: 'Date of the first funded trade',
        floor: 'Drawdown limit after the last payout ($) (optional)',
        floorInvalid: 'Enter an amount above 0, or leave it empty.',
        lastPayoutOn: 'Date of the last payout (optional)',
        lastPayoutOnNeeded: 'Date of the last payout',
        payoutsTaken: 'Payouts so far',
        payoutsTakenInvalid: 'Enter a whole number.',
        peak: 'Highest balance ($) (optional)',
        peakInvalid: 'Enter an amount above 0, or leave it empty.',
        qualifyingDays: 'Payout days so far',
        qualifyingDaysInfo:
            'Days since the last payout with enough profit to count for the next one.',
        qualifyingDaysInvalid: 'Enter a whole number.',
        requestSize: 'Amount you want ($)',
        requestSizeInvalid: 'Enter an amount above 0.',
        title: 'Account',
    },
    missingInput: {
        'balance-at-last-payout':
            'Enter the balance after the last payout. This plan counts the profit since then.',
        'cycle-best-day-profit':
            'Enter your best day since the last payout. This plan limits the profit of one day.',
        'first-funded-trade-on':
            'Enter the date of the first funded trade. This plan counts the days from it.',
        'last-payout-on':
            'Enter the date of the last payout. This plan counts the days from it.',
    },
    outlook: {
        daysToPayout: 'Days until the next payout',
        daysToPayoutAmongPaying: 'Days until the next payout {amongPaying}',
        inDays: '{days, select, 1 {1 day} other {{days} days}}',
        inputFirst: 'First fill in the field that is asked for above.',
        lostBeforePayout: 'Chance to lose the account first',
        notApplicable: 'Does not apply',
        pastPayoutsNotCounted:
            'Payouts you already had are not counted here, so you may go live sooner than shown.',
        snapshotFirst: 'First correct your balance above.',
        title: 'Your next payout',
    },
    peakAssumed:
        'Your current balance is used as the highest balance, because you did not enter one.',
    readiness: {
        belowCushionRule: 'This is below {minimum}. Your rulebook allows it.',
        cushionKept: 'Cushion that stays: {amount} ({basis})',
        firmMinimum:
            'The minimum of the firm is {minimum}, more than the {requested} you ask for',
        liveTriggersNotChecked:
            'This page does not know your earlier payouts, so check yourself whether this payout moves the account to live.',
        maximum: 'The most you can take out: {amount}',
        maximumInfo:
            'This is a limit, not advice. Taking out everything makes it more likely that you lose the account.',
        maximumTitle: 'The most you can take out',
        netAfterSplit: 'What you receive from {amount}',
        payoutRequest: 'Payout',
        simStayCeiling:
            'The firm moves an account to live once it has paid you {limit} in total ({source}, {date}). Payouts you already had are not counted here.',
        title: 'Can you ask for a payout?',
        unreadable: 'These figures do not fit together: {reason}',
    },
    rulebookFailed:
        'Your rulebook could not be loaded, so no payout figures are shown.',
    stake: {
        continueNow: 'Keep trading: {amount}',
        difference: 'Difference: {amount}, {verdict}',
        noise: {
            'beyond-noise': 'large enough to count',
            unknown: 'margin unknown',
            'within-noise': 'too small to say which is better',
        },
        notModeled: {
            'live-not-modeled': 'Not calculated for live accounts.',
        },
        requestedNow: 'You ask for {requested} and receive {received}',
        requestNow: 'Ask for it now: {amount}',
        title: 'Ask for it now or keep trading',
        titleWithCredit: 'Ask for it now or keep trading',
    },
    stored: {
        cumulativePayout: 'Payouts received',
        cushion: 'Cushion you keep',
        dailyLoss: 'Your own daily loss limit',
        dailyProfit: 'Your own daily profit limit',
        floor: 'Drawdown limit',
        highestEod: 'Highest balance at the end of a day',
        highestIntraday: 'Highest balance during a day',
        info: 'These figures come from your saved account.',
        maxRisk: 'Your own limit per trade',
        maxTrades: 'Your own limit on trades per day',
        remove: 'Do not use my account',
        snapshot: 'Balance of',
        title: 'From your account',
    },
    sweep: {
        basis: 'Calculated for a new account with your rulebook, not with the balance above.',
        bustProbability: 'Chance to lose the account',
        caption:
            'Net per month and chance to lose the account for each payout amount',
        covers: 'Also {sizes}',
        creditFree: 'Paid out per month',
        creditInclusive: 'Net per month',
        creditSensitive:
            'Counting only what is paid out, another amount comes first.',
        firmMinimum:
            'The minimum of the firm is {minimum}, more than {requested}',
        firmMinimumEntry:
            'The minimum of the firm is {minimum}, more than your {requested}',
        hazardRanking:
            'Smaller payouts mean more payouts, and so more chances to go live.',
        higherBust:
            'The amount with the highest net also loses the account more often than your own rule.',
        midSize:
            'Payouts from {from} to {to} leave little cushion, so many accounts are lost.',
        offGrid: 'Your own payout of {size} is not in this table.',
        optimum:
            'Highest net: {size} gives {net} per month, with a chance of {bust} to lose the account. Your own {documentedSize} gives {documentedNet} and {documentedBust}.',
        optimumIsDocumented: 'Your own payout amount gives the highest net.',
        outsideSafeBand: 'Little cushion left',
        ranking: 'Sorted by net per month. This is a calculation, not advice.',
        requestSize: 'Amount per payout',
        sentLive: 'Go live',
        tag: {
            documented: 'Your rule',
            optimum: 'Highest net',
        },
        title: 'Payout amounts compared',
        triggerRanking:
            'The amount changes how soon the firm moves an account to live.',
        withinNoise:
            'The amount with the highest net and your own amount are about equally good.',
        yourSize: 'Your amount: {size}',
        yourSizeEffective: 'Your amount: {size} (paid out as {effective})',
    },
} as const;
