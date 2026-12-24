export const propEngineErrorMessages = {
    advisor: {
        instantFundedEval:
            '{plan}: an instant-funded plan has no eval stage to size',
    },
    copyGroup: {
        belowOneContract:
            "A copy group cannot be sized at this stop: one contract at it risks more than the size the members' limits leave for each copy.",
        duplicateMember:
            'Copy-group member ids must be unique; "{id}" appears more than once.',
        evalNotSupported:
            'Copy-group simulation covers funded-stage groups only; eval-stage copy groups are not modeled yet.',
        liveNotModeled:
            'Copy-group sizing is not modeled for live accounts yet.',
        mixedStageSimulation:
            'Every member of a simulated copy group must be in one stage before it can be simulated; group simulation needs one stage.',
        mixedStageSizing:
            'Every member of a copy group must be in one stage before it can be sized; group sizing needs one stage.',
        noMembers: 'A copy group needs at least one member to be sized.',
        noRungToday:
            'A copy group cannot be sized while a member has no rung left to trade today.',
    },
    copySplit: {
        belowOneContract:
            "risk per account {risk, number, usd} is below one {symbol} contract's risk at a {stop} point stop ({contractRisk, number, usd}): this split would never trade in whole contracts, and rounding it up would risk more than asked",
    },
    driftEdge: {
        anchor: 'the anchor reward-to-risk ratio must be positive, got {rr}',
        noFit: 'could not fit a drift edge to win rate {winrate} at rr {rr}',
        winrate:
            'a win rate to fit must be a number strictly between 0 and 1, got {winrate}',
    },
    ladderGrid: {
        atLeastBound: '{field} must be >= {bound}, got "{value}"',
        atLeastOne: '{field} must be >= 1, got "{value}"',
        atMost: '{field} must be <= {limit}, got "{value}"',
        finiteNumber: '{field} must be a finite number, got "{value}"',
        positive: '{field} must be > 0, got "{value}"',
        tooLarge:
            'ladder grid has {size, number} ladders, above the {limit, number} limit',
        tooLargeRemedies:
            'ladder grid has {size, number} ladders, above the {limit, number} limit: raise {step}, lower {slots} or narrow {lo}/{max}',
        tooLargeRemediesWithLimit:
            'ladder grid has {size, number} ladders, above the {limit, number} limit: raise {step}, lower {slots}, narrow {lo}/{max} or raise {limitField}',
        wholeNumber: '{field} must be a whole number, got "{value}"',
    },
    policy: {
        capNeedsCountTrigger:
            'a lifetime payout cap override needs a verified count trigger as its basis',
        commissionTooHigh:
            'must be at most {maximum, number, usd} per round trip, in dollars, not cents',
        countTriggerNeedsCount:
            'a verified count trigger needs its lifetime payout count',
        moreThanZero: 'must be more than zero',
        rebuyLagBasis:
            'an assumed-zero rebuy lag must be 0 days; a measured lag needs the measured basis',
        stopNeedsInstrument:
            'stopPoints needs an instrument: a stop in points has no dollar size without one',
        wholeCents: 'must be a whole number of cents',
    },
    reconstruction: {
        highestEod:
            'An EOD-trailing drawdown needs the highest EOD balance to reconstruct the threshold',
        highestIntraday:
            'An intraday-trailing drawdown needs the highest intraday balance to reconstruct the threshold',
        newSnapshot:
            'A payout is newer than the last snapshot and the snapshot has no highest EOD balance, so the floor after the payout is unknown; enter a new snapshot',
    },
    rulebook: {
        dailyCapMultiple:
            'The daily cap multiple ({multiple, number, exact}) must be at least the reward to risk ({rr, number, exact}), or one win overshoots the daily cap',
        expectancyCeiling:
            'the typical expectancy ceiling ({typical, number, exact}R) must not exceed the strong one ({strong, number, exact}R)',
        ladderFractionCount: 'Enter 1 to {max, number} ladder fractions',
        ladderFractions:
            'ladder fractions must sum to 1, got {total, number, exact}',
        retainedCushion:
            'retained cushion below the standard minimum cushion of {minimum, number, usd} kept after a payout; set allowBelowHardRule2 to keep it',
        retainedCushionRequest:
            'a retained cushion request below the standard minimum cushion of {minimum, number, usd} kept after a payout; set the rulebook allowBelowHardRule2 to keep it',
    },
    simInputs: {
        belowOneContract:
            "{field} {risk, number, usd} is below one {symbol} contract's risk at a {stop} point stop ({contractRisk, number, usd}): funded flat risk is placed in whole contracts and rounded down, so it would never trade, and rounding it up would risk more than asked. Raise it to at least {contractRisk, number, usd}, or use a micro instrument or a tighter stop.",
        needsPositionSizing:
            '{field} needs position sizing: set stopPoints (a positive stop distance in points) and instrument, so percent-of-cushion risk is placed in whole contracts, at least one and at most the {scope} contract limit.',
    },
    snapshot: {
        balanceFarAbove:
            'A {field, select, balance {balance} balanceAtLastPayout {balance at the last payout} dashboardFloor {dashboard floor} floorAtLastPayout {floor at the last payout} highestEodBalance {highest end-of-day balance} other {highest intraday balance}} of {amount, number, usd} is {above, number, usd} above the {accountSize, number, usd} account size, more than the {ceiling, number, usd} {phase, select, eval {an evaluation account} other {a funded account}} plausibly gains. Check the account size and the amount.',
        balanceFarAboveZeroBased:
            'A {field, select, balance {balance} balanceAtLastPayout {balance at the last payout} dashboardFloor {dashboard floor} floorAtLastPayout {floor at the last payout} highestEodBalance {highest end-of-day balance} other {highest intraday balance}} of {amount, number, usd} ($0-based, {nominal, number, usd} in full) is {above, number, usd} above the {accountSize, number, usd} account size, more than the {ceiling, number, usd} {phase, select, eval {an evaluation account} other {a funded account}} plausibly gains. Check the account size and the amount.',
        balanceLooksNominal:
            'A $0-based {field, select, balance {balance} balanceAtLastPayout {balance at the last payout} dashboardFloor {dashboard floor} floorAtLastPayout {floor at the last payout} highestEodBalance {highest end-of-day balance} other {highest intraday balance}} of {amount, number, usd} would put this {accountSize, number, usd} account at {nominal, number, usd}. If the firm dashboard shows the full account balance, set the dashboard convention to nominal.',
        balanceLooksZeroBased:
            'A {field, select, balance {balance} balanceAtLastPayout {balance at the last payout} dashboardFloor {dashboard floor} floorAtLastPayout {floor at the last payout} highestEodBalance {highest end-of-day balance} other {highest intraday balance}} of {amount, number, usd} is at or below the {startingFloor, number, usd} starting floor of a {accountSize, number, usd} account, so the account would already be breached. If the firm dashboard shows profit from $0, set the dashboard convention to $0-based.',
        cushionAboveDrawdown:
            'A dashboard floor of {floor, number, usd} leaves {cushion, number, usd} of cushion under the {balance, number, usd} balance, more than the {drawdown, number, usd} trailing drawdown allows before it locks.',
        cushionAboveDrawdownAtClose:
            'A dashboard floor of {floor, number, usd} leaves {cushion, number, usd} of cushion under the {balance, number, usd} balance, more than the {drawdown, number, usd} trailing drawdown allows before it locks. The snapshot balance is the end-of-day close of the snapshot date.',
        floorAtOrAboveBalance:
            'A {field, select, balance {balance} balanceAtLastPayout {balance at the last payout} dashboardFloor {dashboard floor} floorAtLastPayout {floor at the last payout} highestEodBalance {highest end-of-day balance} other {highest intraday balance}} of {floor, number, usd} is at or above the {balance, number, usd} {balanceField, select, balance {balance} balanceAtLastPayout {balance at the last payout} dashboardFloor {dashboard floor} floorAtLastPayout {floor at the last payout} highestEodBalance {highest end-of-day balance} other {highest intraday balance}}, so the account would already be breached.',
        floorBelowStart:
            'A {field, select, balance {balance} balanceAtLastPayout {balance at the last payout} dashboardFloor {dashboard floor} floorAtLastPayout {floor at the last payout} highestEodBalance {highest end-of-day balance} other {highest intraday balance}} of {amount, number, usd} is below the {startingFloor, number, usd} starting floor of a {accountSize, number, usd} account, but a floor never drops below where it starts. Check the amount and the dashboard convention.',
        floorBelowStartZeroBased:
            'A {field, select, balance {balance} balanceAtLastPayout {balance at the last payout} dashboardFloor {dashboard floor} floorAtLastPayout {floor at the last payout} highestEodBalance {highest end-of-day balance} other {highest intraday balance}} of {amount, number, usd} ($0-based, {nominal, number, usd} in full) is below the {startingFloor, number, usd} starting floor of a {accountSize, number, usd} account, but a floor never drops below where it starts. Check the amount and the dashboard convention.',
        fundedResetNotOffered:
            '{plan} offers no funded reset, so {used, plural, one {# funded reset} other {# funded resets}} cannot have been used.',
        fundedResetNotTaken:
            'This account did not take the {option} option, so {used, plural, one {# funded reset} other {# funded resets}} cannot have been used.',
        fundedResetsAboveAllowed:
            '{plan} allows at most {allowed, plural, one {# funded reset} other {# funded resets}} before the first payout, not {used}.',
        highestEodBelowBalance:
            'The highest end-of-day balance of {highest, number, usd} is below the {balance, number, usd} balance. The snapshot balance is the end-of-day close of the snapshot date. No close can be above the highest close, so enter the balance at the close, not a reading taken during the session.',
        highestIntradayBelowClose:
            'The highest intraday balance of {highest, number, usd} is below {close, number, usd}, a balance the account already reached, but the intraday high includes every close.',
        implausible: 'Implausible account snapshot: {issues}',
        issue: '{field}: {issue}',
        liveStart:
            'A live account after {plan} starts at {start, number, usd}, not {entered, number, usd}.',
        liveStartRange:
            'A live account after {plan} starts at between {lowest, number, usd} and {highest, number, usd}, not {entered, number, usd}.',
    },
    start: {
        closedForInactivity:
            "consecutiveIdleDays ({days}) is at or beyond {plan}'s inactivity limit of {limit} for the {phase} phase: the account is already closed for inactivity",
        evalBusted: 'the account is already busted',
        evalPassed: 'the account has already passed the eval',
        fundedBusted: 'the funded account is already busted',
        fundedConcluded: 'the funded account has already concluded',
        noSessionInHorizon:
            'elapsedDays ({elapsed}) leaves no session under the simulation horizon (maxDays {horizon})',
        noSessionUnderDayCap:
            'elapsedDays ({elapsed}) leaves no session under the eval-day cap ({cap})',
        payoutRequestBelowMinimum:
            "payoutRequestPolicy is FullRequestOnly with payoutRequestSize {request}, below {plan}'s minimum payout request of {minimum}",
    },
    valueChain: {
        eligibleStepFailed:
            'the first-payout-eligible step failed ({reason}), so there is no account to take the first payout from',
        noEligibleAccount:
            'value/ValueChain: no first-payout-eligible account of {accountSize} dollars passes the payout gates after the documented request ({blocker}), even at {sessions} equal winning sessions totalling {ceiling} dollars',
    },
} as const;
