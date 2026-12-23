export const positionSizeMessages = {
    input: {
        fundedStartTier: 'Funded start',
        fundedTier: 'From {profit} profit',
        instrument: 'Instrument',
        instrumentOption: '{symbol}: {name} ({value} per point)',
        optional: 'Optional, leave blank to skip',
        phase: 'Phase',
        retryFee: 'Retry fee ($)',
        retryFeeInvalid: 'Enter a retry fee of $0 or more.',
        risk: 'Risk per trade ($)',
        riskInvalid: 'Enter a dollar risk above $0.',
        room: 'Room left today (cushion or daily loss limit)',
        roomInvalid: 'Enter a room of $0 or more, or leave it blank.',
        stop: "Today's stop (points)",
        stopInvalid: 'Enter a stop from {min} to {max} points.',
        tier: 'Funded contract tier',
        title: 'Trade',
        unit: 'Risk shown as',
    },
    note: {
        atRiskIfBusted:
            'At risk if busted: {fee} (retry fee), assuming a fresh eval; a fee already paid is never added on top.',
        belowOneContract:
            'No whole {symbol} contract fits: one contract at a {stop} point stop risks {contractRisk}, above your {risk}. The eval simulation still models {risk} per trade, because eval risk is capped at the contract limit and not rounded to whole contracts, but a real order needs at least one contract: raise the risk, tighten the stop or use a micro.',
        cappedOffTick:
            'The {phase, select, eval {eval} other {funded}} contract limit is {cap} {symbol}: {fitting} would fit at your {stop} point stop. {risk} on {cap} contracts lands at a {exactStop} point stop, off the {tick} point tick: offset the entry to a stop of {tickStop} points, which risks {tickRisk}. A wider stop on {cap} contracts risks more than you entered.',
        cappedOnTick:
            'The {phase, select, eval {eval} other {funded}} contract limit is {cap} {symbol}: {fitting} would fit at your {stop} point stop. Offset the entry to a stop of {tickStop} points to put {tickRisk} on {cap} contracts. A wider stop on {cap} contracts risks more than you entered.',
        exactStop:
            'The exact stop for {risk} on {contracts} {symbol} is {exactStop} points, off the {tick} point tick: rounded down to {tickStop} points it risks {tickRisk}, never more than you entered.',
    },
    phase: { eval: 'Eval', funded: 'Funded' },
    sibling: {
        exceedsBudget:
            "That would exceed your plan's full drawdown budget, not today's remaining cushion or daily loss limit: a real risk of ruin from one fat-fingered symbol.",
        exceedsPlannedRisk: 'That risks more than you intended on this trade.',
        exceedsRoom:
            'That would exceed the room left today (your cushion or daily loss limit): a real risk of ruin from one fat-fingered symbol.',
        risk: 'The same {contracts} on {symbol} would risk {risk}.',
    },
    status: {
        belowOneContractEval:
            'No whole {symbol} contract fits: one contract risks {contractRisk}.',
        belowOneContractRefused:
            'No whole {symbol} contract fits: one contract risks {contractRisk}, and the funded simulation refuses this risk.',
        capped: '{contracts} {symbol}, held to the {phase, select, eval {eval} other {funded}} contract limit{hasStop, select, yes {; the stop for the exact risk is {stop} points, risking {stopRisk}} other {}}.',
        placed: '{contracts} {symbol}{hasLeftover, select, yes {, {leftover} left over} other {}}{hasStop, select, yes {; the stop for the exact risk is {stop} points, risking {stopRisk}} other {}}.',
    },
    summary: {
        contracts: 'Contracts',
        contractsCaption:
            'at a {stop} point stop; one contract risks {contractRisk}',
        evNeedsAccount: 'EV at stake needs an account; see the account pages.',
        exactStop: 'Stop for the exact risk',
        exactStopCaption: 'risks {risk} on {contracts} {symbol}',
        feeEquivalent: 'Fee equivalent: {disclosure}.',
        leftover: 'Leftover',
        leftoverCaption: '{amount} placed at your stop',
        limit: '{phase, select, eval {Eval} other {Funded}} contract limit',
        limitBinds: 'the contract limit binds: see the stop',
        limitCaption:
            'the limit stops binding at a stop of at least {stop} pts',
        noLimit: 'none modeled for this plan and phase',
        noWholeContract: 'no whole contract fits',
        points: '{points} pts',
        risk: 'Risk, shown as',
        title: 'Position',
    },
    unavailable: {
        lead: 'Fix the highlighted field to see the position.',
        title: 'No position yet',
    },
} as const;
