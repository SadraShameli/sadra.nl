export const propEngineErrorMessages = {
    advisor: {
        instantFundedEval:
            '{plan} starts funded, so there is no eval to choose a risk for',
    },
    copyGroup: {
        belowOneContract:
            'There is no risk for this copy group: at this stop one contract already risks more than the limits of the accounts allow.',
        duplicateMember: 'The account “{id}” is in the copy group twice.',
        evalNotSupported:
            'Copy groups can only be simulated with funded accounts, not with evals.',
        liveNotModeled:
            'There is no advice yet for copy groups with live accounts.',
        mixedStageSimulation:
            'All accounts of a copy group must be in the same stage to simulate them together.',
        mixedStageSizing:
            'All accounts of a copy group must be in the same stage to choose one risk for them.',
        noMembers: 'A copy group needs at least one account.',
        noRungToday:
            'There is no risk for this copy group today, because one of its accounts may not trade any more today.',
    },
    copySplit: {
        belowOneContract:
            '{risk, number, usd} per account is less than one {symbol} contract risks at a stop of {stop} points ({contractRisk, number, usd}), so this split can never trade',
    },
    driftEdge: {
        anchor: 'the reward to risk must be above 0, not {rr}',
        noFit: 'a win rate of {winrate} at a reward to risk of {rr} cannot be calculated',
        winrate: 'the win rate must be between 0 and 1, not {winrate}',
    },
    ladderGrid: {
        atLeastBound: '{field} must be {bound} or more, not “{value}”',
        atLeastOne: '{field} must be 1 or more, not “{value}”',
        atMost: '{field} must be {limit} or less, not “{value}”',
        finiteNumber: '{field} must be a number, not “{value}”',
        positive: '{field} must be above 0, not “{value}”',
        tooLarge:
            'this gives {size, number} ladders, and at most {limit, number} can be compared',
        tooLargeRemedies:
            'this gives {size, number} ladders, and at most {limit, number} can be compared: raise {step}, lower {slots} or bring {lo} and {max} closer together',
        tooLargeRemediesWithLimit:
            'this gives {size, number} ladders, and at most {limit, number} can be compared: raise {step}, lower {slots}, bring {lo} and {max} closer together or raise {limitField}',
        wholeNumber: '{field} must be a whole number, not “{value}”',
    },
    policy: {
        capNeedsCountTrigger:
            'a limit on payouts in total can only be changed when the firm moves you live after a known number of payouts',
        commissionTooHigh:
            'must be at most {maximum, number, usd} for buying and selling together, in dollars and not in cents',
        countTriggerNeedsCount:
            'the number of payouts after which the firm moves you live is missing',
        moreThanZero: 'must be above 0',
        rebuyLagBasis:
            'the days until rebuy must be 0, unless you measured them',
        stopNeedsInstrument:
            'choose an instrument too, because a stop in points has no amount without one',
        wholeCents: 'must be a whole number of cents',
    },
    reconstruction: {
        highestEod:
            'Enter the highest balance at the end of a day, because the drawdown limit follows it',
        highestIntraday:
            'Enter the highest balance during a day, because the drawdown limit follows it',
        newSnapshot:
            'You had a payout after your last balance, so the drawdown limit is not known. Enter a new balance',
    },
    rulebook: {
        dailyCapMultiple:
            'The most profit per day ({multiple, number, exact}× the risk) must be at least the reward to risk ({rr, number, exact}:1), or one win is already too much',
        expectancyCeiling:
            'the limit for a normal result per trade ({typical, number, exact}R) must not be above the limit for a strong one ({strong, number, exact}R)',
        ladderFractionCount: 'Enter 1 to {max, number} steps',
        ladderFractions:
            'The steps must add up to 100%, not {total, number, ::percent .##}',
        retainedCushion:
            'Keep at least {minimum, number, usd} after a payout, or allow a smaller cushion in the rulebook',
        retainedCushionRequest:
            'Keep at least {minimum, number, usd} after a payout, or allow a smaller cushion in the rulebook',
    },
    simInputs: {
        belowOneContract:
            'The funded risk of {risk, number, usd} is less than one {symbol} contract risks at a stop of {stop} points ({contractRisk, number, usd}), so it can never trade. Enter at least {contractRisk, number, usd}, or choose a micro contract or a smaller stop.',
        needsPositionSizing:
            'Choose an instrument and a stop, so that a risk in percent can be turned into whole contracts.',
    },
    snapshot: {
        balanceFarAbove:
            '{field, select, balance {The balance} balanceAtLastPayout {The balance after the last payout} dashboardFloor {The drawdown limit shown by the firm} floorAtLastPayout {The drawdown limit after the last payout} highestEodBalance {The highest balance at the end of a day} other {The highest balance during a day}} of {amount, number, usd} is far above the account size of {accountSize, number, usd}. Check both.',
        balanceFarAboveZeroBased:
            '{field, select, balance {The balance} balanceAtLastPayout {The balance after the last payout} dashboardFloor {The drawdown limit shown by the firm} floorAtLastPayout {The drawdown limit after the last payout} highestEodBalance {The highest balance at the end of a day} other {The highest balance during a day}} of {amount, number, usd} above $0 is too much for an account of {accountSize, number, usd}. Check both.',
        balanceLooksNominal:
            '{field, select, balance {The balance} balanceAtLastPayout {The balance after the last payout} dashboardFloor {The drawdown limit shown by the firm} floorAtLastPayout {The drawdown limit after the last payout} highestEodBalance {The highest balance at the end of a day} other {The highest balance during a day}} of {amount, number, usd} is too high for a balance that starts at $0. Choose “Starts at the account size” if your firm shows it that way.',
        balanceLooksZeroBased:
            '{field, select, balance {The balance} balanceAtLastPayout {The balance after the last payout} dashboardFloor {The drawdown limit shown by the firm} floorAtLastPayout {The drawdown limit after the last payout} highestEodBalance {The highest balance at the end of a day} other {The highest balance during a day}} of {amount, number, usd} is below the limit of {startingFloor, number, usd}, so the account would be lost. Choose “Starts at $0” if your firm shows it that way.',
        cushionAboveDrawdown:
            'A drawdown limit of {floor, number, usd} is too far below the balance of {balance, number, usd}. This plan allows at most {drawdown, number, usd} between them.',
        cushionAboveDrawdownAtClose:
            'A drawdown limit of {floor, number, usd} is too far below the balance of {balance, number, usd}. This plan allows at most {drawdown, number, usd} between them. Enter the balance at the end of the day.',
        floorAtOrAboveBalance:
            '{field, select, balance {The balance} balanceAtLastPayout {The balance after the last payout} dashboardFloor {The drawdown limit shown by the firm} floorAtLastPayout {The drawdown limit after the last payout} highestEodBalance {The highest balance at the end of a day} other {The highest balance during a day}} ({floor, number, usd}) must be below {balanceField, select, balance {the balance} balanceAtLastPayout {the balance after the last payout} dashboardFloor {the drawdown limit shown by the firm} floorAtLastPayout {the drawdown limit after the last payout} highestEodBalance {the highest balance at the end of a day} other {the highest balance during a day}} ({balance, number, usd}), or the account would be lost.',
        floorBelowStart:
            '{field, select, balance {The balance} balanceAtLastPayout {The balance after the last payout} dashboardFloor {The drawdown limit shown by the firm} floorAtLastPayout {The drawdown limit after the last payout} highestEodBalance {The highest balance at the end of a day} other {The highest balance during a day}} of {amount, number, usd} is below {startingFloor, number, usd}, the limit this account started with, and it never goes down. Check the amount and “How your firm shows the balance”.',
        floorBelowStartZeroBased:
            '{field, select, balance {The balance} balanceAtLastPayout {The balance after the last payout} dashboardFloor {The drawdown limit shown by the firm} floorAtLastPayout {The drawdown limit after the last payout} highestEodBalance {The highest balance at the end of a day} other {The highest balance during a day}} of {amount, number, usd} is below the limit this account started with, and it never goes down. Check the amount and “How your firm shows the balance”.',
        fundedResetNotOffered:
            '{plan} has no funded reset, so you cannot have used {used, plural, one {# funded reset} other {# funded resets}}.',
        fundedResetNotTaken:
            'You did not choose the option {option} for this account, so you cannot have used {used, plural, one {# funded reset} other {# funded resets}}.',
        fundedResetsAboveAllowed:
            '{plan} allows at most {allowed, plural, one {# funded reset} other {# funded resets}} before the first payout, not {used}.',
        highestEodBelowBalance:
            'The highest balance at the end of a day cannot be lower than your balance ({balance, number, usd}). Enter the highest one you ever had.',
        highestIntradayBelowClose:
            'The highest balance during a day cannot be lower than {close, number, usd}, a balance you already had. Enter the highest one you ever had.',
        implausible: 'This balance does not fit the account. {issues}',

        liveStart:
            'A live account after {plan} starts at {start, number, usd}, not at {entered, number, usd}.',
        liveStartRange:
            'A live account after {plan} starts between {lowest, number, usd} and {highest, number, usd}, not at {entered, number, usd}.',
    },
    start: {
        closedForInactivity:
            'the account is already closed: {days} days without a trade, and {plan} allows {limit}',
        evalBusted: 'the account is already lost',
        evalPassed:
            'the balance has reached the profit target, so first record that you passed the eval',
        fundedBusted: 'the funded account is already lost',
        fundedConcluded: 'the funded account has already ended',
        noSessionInHorizon:
            'after {elapsed} days no trading day is left, because the simulation looks {horizon} days ahead',
        noSessionUnderDayCap:
            'after {elapsed} days no trading day is left, because this eval may take {cap} days',
        payoutRequestBelowMinimum:
            'the payout of {request} dollars is below the minimum of {minimum} dollars of {plan}',
    },
    valueChain: {
        eligibleStepFailed:
            'the first payout cannot be calculated, because the step before it failed ({reason})',
        noEligibleAccount:
            'no account of {accountSize} dollars still meets the payout rules after this request ({blocker}), not even with {sessions} equal winning days of {ceiling} dollars together',
    },
} as const;
