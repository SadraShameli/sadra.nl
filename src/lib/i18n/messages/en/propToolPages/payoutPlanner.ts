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
        'nothing-withdrawable': 'you cannot take out anything yet',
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
        count: '{gate}: {countText} {count, plural, one {more} other {more}}',
        days: '{gate}: {countText} {count, plural, one {day} other {days}} left',
        dollars: '{gate}: {amount} more needed',
        dollarsSpread:
            '{gate}: {amount} more needed, at most {largest} on one day',
    },
    wait: {
        calendarDays:
            'Wait {countText} {count, plural, one {calendar day} other {calendar days}}',
        never: 'This payout is no longer possible',
        noClosedForm: 'You need more profit or time',
        profit: 'You need {amount} more profit',
        profitSpread:
            'You need {amount} more profit, at most {largest} on one day',
        qualifyingDays:
            'You need {countText} more {count, plural, one {payout day} other {payout days}}',
        someProfit: 'You still need profit',
    },
    wouldTriggerLive: 'this payout would move the account to live ({trigger})',
} as const;

export const payoutPlannerMessages = {
    assumptions: {
        effect: {
            conservative: 'This makes the result look a little worse.',
            optimistic: 'This makes the result look a little better.',
        },
        lead: 'Risk {risk}, take profit {takeProfit}, win rate {winrate}, reward to risk {ratio}, up to {trades, select, 1 {1 trade} other {{trades} trades}} a day, cushion {cushion}, {trials} simulations of {horizon} days.',
        sourceOwn:
            'These values come from <link>your rulebook</link>, not from the inputs of the other tools.',
        sourceStandard:
            'These values are the standard rules, not the inputs of the other tools. Log in to use your own rulebook.',
        title: 'What is used',
    },
    fixField:
        '{count, plural, one {Correct the marked field to see the result.} other {Correct the # marked fields to see the result.}}',
    implausible: {
        'balance-far-above-account-size':
            '{field} is far above the {size} this plan starts with. Check both.',
        'balance-looks-nominal':
            '{field} looks like the full balance. Check the amount.',
        'balance-looks-zero-based':
            '{field} is below the drawdown limit. Enter the full balance: {size} plus your profit.',
        'cushion-above-drawdown':
            '{field} leaves more room than the drawdown of this plan allows. Check the balance and the highest balance.',
        'floor-at-or-above-balance':
            '{field} is not below the balance, so this account would be lost. Check both.',
        'floor-below-starting-floor':
            '{field} is lower than where this plan starts. Check the amount.',
        'funded-resets-above-allowed': '{field} is more than this plan allows.',
        'highest-eod-below-balance': '{field} cannot be below the balance.',
        'highest-intraday-below-close': '{field} cannot be below the balance.',
        'live-start-outside-documented':
            '{field} does not fit the live rules of this plan.',
    },
    implausibleField:
        '{field, select, balance {The balance} balanceAtLastPayout {The balance after the last payout} floorAtLastPayout {The drawdown limit after the last payout} highestEodBalance {The highest balance} highestIntradayBalance {The highest balance} dashboardFloor {The drawdown limit} fundedResetsUsed {The number of resets} other {This value}}',
    input: {
        balance: 'Balance ($)',
        balanceAtLastPayout: 'Balance after the last payout ($)',
        balanceAtLastPayoutInfo:
            'This plan counts the profit you made since then.',
        cycleBestDay: 'Best day since the last payout ($)',
        cycleBestDayInfo:
            'This plan limits how much of the profit may come from one day.',
        dateInFuture: 'This date is in the future.',
        dateInvalid: 'This date does not exist.',
        firstFundedTradeOn: 'Date of the first funded trade',
        floor: 'Drawdown limit after the last payout ($)',
        lastPayoutOn: 'Date of the last payout',
        more: 'More about this account',
        payoutsTaken: 'Payouts so far',
        peak: 'Highest balance ($)',
        peakBelowBalance: 'Enter at least your balance of {balance}.',
        peakInfo:
            'The drawdown limit follows this balance. Empty means that your balance is the highest one.',
        qualifyingDays: 'Payout days so far',
        qualifyingDaysInfo:
            'Days since the last payout with enough profit to count for the next one.',
        requestSize: 'Amount you want ($)',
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
        inDays: '{days, select, 1 {1 day} other {{days} days}}',
        liveTitle: 'Payouts can move this account to live',
        lostBeforePayout: 'Chance to lose the account first',
        marginInfo: 'The number after ± is the margin of the simulation.',
        met: 'Met',
        notApplicable: 'Does not apply',
        open: 'Open',
        pastPayoutsNotCounted:
            'Payouts you already had are not counted here, so you may go live sooner than shown.',
        title: 'Your next payout',
    },
    peakAssumed:
        'Your current balance is used as the highest balance, because you did not enter one.',
    readiness: {
        belowCushionRule:
            'This is below {minimum}. {owner, select, user {Your rulebook allows} other {The standard rules allow}} it.',
        cushionKept: 'Cushion that stays: {amount} ({basis})',
        firmMinimum:
            'The minimum of the firm is {minimum}, more than the {requested} you ask for',
        liveTriggersNotChecked:
            'This page does not know your earlier payouts, so check yourself whether this payout moves the account to live.',
        lowered:
            'The plan pays out at most {paid} this time, less than the {requested} you want.',
        maximum: 'Highest possible',
        maximumInfo:
            'This is a limit, not advice. Taking out everything makes it more likely that you lose the account.',
        netAfterSplit: 'You receive',
        notReady:
            'Not ready: {count, plural, one {# open point} other {# open points}}',
        payoutRequest: 'Payout',
        ready: 'You can ask for a payout.',
        simStayCeiling:
            'The firm moves an account to live once it has paid you {limit} in total ({source}, {date}). Payouts you already had are not counted here.',
        title: 'Can you ask for a payout?',
        unreadable: 'These figures do not fit together: {reason}',
    },
    rulebookFailed:
        'Your rulebook could not be loaded, so no payout figures are shown.',
    stake: {
        continueNow: 'Keep trading',
        difference: 'Difference: {amount}, {verdict}',
        info: 'What you are expected to earn from here, payouts included. Later payouts follow the standard amount. The number after ± is the margin of the simulation.',
        noise: {
            'beyond-noise': 'large enough to count',
            unknown: 'margin unknown',
            'within-noise': 'too small to say which is better',
        },
        notModeled: {
            'live-not-modeled': 'Not calculated for live accounts.',
        },
        requestNow: 'Ask for {amount} now',
        title: 'Ask for it now or keep trading',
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
        basis: 'Calculated for a new account with {owner, select, user {your rulebook} other {the standard rules}}, not with the balance above.',
        bustProbability: 'Account lost',
        caption:
            'Net per month and chance to lose the account for each payout amount',
        covers: 'Also {sizes}',
        creditFree: 'Net without open payouts',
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
            '{size} gives the highest net, but also loses the account more often than {owner, select, user {your own} other {the standard}} {own}.',
        lowerBust:
            '{size} gives a higher net than {owner, select, user {your own} other {the standard}} {own} and loses the account less often.',
        offGrid:
            '{owner, select, user {Your own} other {The standard}} payout of {size} is not in this table.',
        optimum:
            '{size} gives a higher net than {owner, select, user {your own} other {the standard}} {own}. The chance to lose the account is about the same.',
        optimumIsDocumented:
            '{owner, select, user {Your own} other {The standard}} payout amount gives the highest net.',
        outsideSafeBand: 'Your amount of {size} leaves little cushion',
        ranking:
            'Net per month counts the profit you still have in the account; paid out counts only payouts. The number after ± is the margin of the simulation. This is a calculation, not advice.',
        requestSize: 'Amount per payout',
        riskiest:
            'In this simulation {size} loses the account more often than {safeSize}: {share} against {safeShare}.',
        sameAs: 'Same as {size}: the plan does not pay out more.',
        sentLive: 'Go live',
        tag: {
            documented:
                '{owner, select, user {Your rule} other {Standard rule}}',
            optimum: 'Highest net',
        },
        title: 'Payout amounts compared',
        triggerRanking:
            'The amount changes how soon the firm moves an account to live.',
        withinNoise:
            '{size} gives the highest net, but {owner, select, user {your own} other {the standard}} {own} is about equally good.',
        yourSizeEffective: 'Your amount of {size} is paid out as {effective}.',
    },
} as const;
