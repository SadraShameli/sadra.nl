export const positionSizeMessages = {
    input: {
        fundedStartTier: 'Start',
        fundedTier: 'From {profit} profit',
        instrument: 'Instrument',
        phase: 'Phase',
        retryFee: 'Cost of a new attempt ($)',
        retryFeeInvalid: 'Enter an amount of 0 or more.',
        risk: 'Risk per trade ($)',
        riskInvalid: 'Enter an amount above 0.',
        room: 'Room left today ($)',
        roomInfo: 'What you may still lose today before a limit stops you.',
        roomInvalid: 'Enter an amount of 0 or more, or leave it empty.',
        stop: 'Stop (points)',
        stopInvalid: 'Enter a stop from {min} to {max} points.',
        tier: 'Contract limit at',
        title: 'Trade',
        unit: 'Show risk in',
    },
    note: {
        atRiskIfBusted: 'If you lose the account, a new attempt costs {fee}.',
        belowOneContract:
            'One {symbol} contract with a stop of {stop} points risks {contractRisk}, more than your {risk}. Take a closer stop, a micro contract or more risk.',
        cappedOffTick:
            'The {phase, select, eval {eval} other {funded}} limit is {cap} {symbol}, while {fitting} would fit with a stop of {stop} points. For {risk} the stop would be {exactStop} points; the closest step of {tick} is {tickStop} points and risks {tickRisk}.',
        cappedOnTick:
            'The {phase, select, eval {eval} other {funded}} limit is {cap} {symbol}, while {fitting} would fit with a stop of {stop} points. With a stop of {tickStop} points you risk {tickRisk}.',
        exactStop:
            'For {risk} on {contracts} {symbol} the stop is {exactStop} points. The closest step of {tick} is {tickStop} points and risks {tickRisk}.',
        limitedByRoom:
            'You may still lose {room} today, so the position is made for {room} and not for your {risk}.',
    },
    phase: { eval: 'Eval', funded: 'Funded' },
    sibling: {
        exceedsBudget: 'That is more than the whole drawdown of your plan.',
        exceedsPlannedRisk: 'That is more than you want to risk.',
        exceedsRoom: 'That is more than you may still lose today.',
        risk: 'Watch the symbol: {contracts} on {symbol} would risk {risk}.',
    },
    status: {
        belowOneContractEval:
            'No whole {symbol} contract fits. One contract risks {contractRisk}.',
        belowOneContractRefused:
            'No whole {symbol} contract fits. One contract risks {contractRisk}.',
        capped: '{contracts} {symbol}, held to the {phase, select, eval {eval} other {funded}} contract limit{hasStop, select, yes {; the stop for the exact risk is {stop} points, risking {stopRisk}} other {}}.',
        noRoomToday:
            'You may still lose {room} today, less than the {contractRisk} of one {symbol} contract. Do not take this trade.',
        placed: '{contracts} {symbol}{hasLeftover, select, yes {, {leftover} left over} other {}}{hasStop, select, yes {; the stop for the exact risk is {stop} points, risking {stopRisk}} other {}}.',
    },
    summary: {
        contracts: 'Contracts',
        contractsCaption:
            'With a stop of {stop} points; one contract risks {contractRisk}',
        exactStop: 'Stop for the exact risk',
        exactStopCaption: 'Risks {risk} on {contracts} {symbol}',
        feeEquivalent: 'In cost of a new attempt: {disclosure}.',
        leftover: 'Not used',
        leftoverCaption: 'You risk {amount} with this stop',
        limit: '{phase, select, eval {Eval} other {Funded}} contract limit',
        limitBinds: 'The contract limit holds you back',
        limitCaption: 'Matters only with a stop under {stop} points',
        noLimit: 'No limit known',
        nothingLeft: 'All {amount} used',
        noWholeContract: 'No whole contract fits',
        points: '{points} points',
        risk: 'Risk',
        title: 'Position',
    },
    unavailable: {
        lead: 'Correct the marked fields to see the position.',
        title: 'No position yet',
    },
} as const;
