export const propEngineAdvisorDifferenceReasonMessages = {
    cause: {
        'no-gate-run': 'no gate run has been recorded',
        'retained-cushion-mismatch':
            'the retained cushion did not match the flat baseline',
        'solve-cap-reached': 'the solver hit its cap before converging',
        'stale-tree': 'the gate ran on a stale tree',
    },
    override: {
        beyondNoise:
            "your payout request earns more than the engine's best payout size beyond the sweep's noise band, so the sweep's best row is not the best size",
        figures:
            '{overrideNet} at a {overrideRequest} request against {optimumNet} at {optimumRequest}, bust probability {overrideBust} against {optimumBust}, retaining {cushion} ({basis}).',
        fromStart:
            'In the payout-size sweep over {days} funded days, {comparison}: credit-inclusive monthly net {figures}',
        fromState:
            'In the payout-size sweep over {days} funded days, {comparison}: credit-inclusive expected cash over the funded window {figures}',
        moreBust:
            "your payout request earns more than the engine's best payout size but with a higher bust probability",
        underperforms:
            "your payout request underperforms the engine's best payout size",
    },
    refusal: {
        'flat-below-one-contract':
            'the documented flat risk places below one contract at the entered stop',
        'no-candidates':
            'no funded candidate could be built for this plan and stop',
        'payout-override-rejected':
            'the personal payout request is not a positive whole-cent amount, so it was ignored and the rulebook request was used',
    },
    text: {
        aggressiveOptimumChurn:
            'A verified conduct pattern flags this as aggressive sizing: "{quote}"',
        assumedInputs:
            'One or more inputs are defaulted, not measured; see the assumption list.',
        candidatesLeftOut:
            '{count, plural, one {# candidate} other {# candidates}} left out of the sweep.',
        ceilingCap: 'Capped at the {ceiling} profit ceiling for today.',
        consistencyCap:
            "Capped at {maximum}, the most today's profit can be before the payout is pushed out.",
        consistencyNotEvaluated:
            'This plan has no consistency rule to evaluate.',
        cushionCap: 'Capped so at least {cushion} of retained cushion remains.',
        dailyLossCap: 'Capped by the {limit} daily loss limit.',
        documentedLadderNeverFunded:
            'Your documented ladder never funded the account in {sims} simulated attempts, so it has no cost or speed to compare with the optimum.',
        documentedLadderNotScored:
            'Your documented ladder was requested but not scored ({sims} simulations planned), so it is not compared with the optimum.',
        dpGridMisaligned:
            'The {drawdown} drawdown is not an even multiple of the {step} cushion step; informational only.',
        dpGridSaturation:
            'The DP grid is saturated at this state; the solve may be less reliable here.',
        dpIneligible: 'Not DP-eligible: {reason}',
        dpModelGap: 'The DP model has a known gap here: {gap}',
        dpNotValidated: 'The DP result is not validated ({cause}).',
        dpObjectiveMismatch:
            'This DP row was solved for a different objective than the one shown here.',
        dpPayoutPolicyMismatch:
            'This DP row used a different payout policy than the headline.',
        dpStateUnreached:
            "Day {day} is past this DP solve's horizon; the state was never reached.",
        engineInputsRefused: 'The engine refused these inputs: {refusal}.',
        engineLadderNeverFunded:
            "The engine's best ladder never funded the account in {sims} simulated attempts, so no cost or speed to funded can be compared here.",
        firmMinimumAboveRequest:
            "Requested {requested}, raised to the firm's {minimum} minimum.",
        flatRiskIgnoresState:
            'The documented flat {documented} risk ignores your current state; a one-step comparison favours {optimum} over the documented {documented}, {gap}; documented sizing afterwards.',
        freshStartApproximation:
            'This optimum was computed from a fresh start, not the current account state.',
        gapExact: 'an exact difference with no measured uncertainty',
        gapInStandardErrors: '{count} combined SEs apart',
        horizonCreditOneRequest:
            'Over the {days}-day horizon, the credit reflects only one payout request.',
        liveFloorMinimumTrade:
            "This account sits on its live floor, which is still alive. The smallest placeable trade is {isPlaced, select, yes {one contract at your entered stop} other {one cent, since no instrument and stop are entered}}, {risk} of risk. Any loss breaches the live floor, and a live account cannot be repurchased. Offering that one trade is this tool's minimum-trade convention, not a firm rule; not trading is the alternative.",
        liveFloorMinimumTradeLimited:
            '{trade} The caps beside it (the daily loss room and any personal max risk per trade) leave only {affordable} of risk.',
        liveFloorMinimumTradeRefused:
            '{trade} The caps beside it (the daily loss room and any personal max risk per trade) leave no room for it, so no trade is offered.',
        liveModelApproximation:
            'No account-level live model exists for this firm; the firm-level rule is used instead.',
        liveNotModeled: 'Live-stage rules are not modeled for this firm.',
        liveTriggersNotChecked:
            'Live-transition triggers are not verified yet; engine numbers here are optimistic.',
        noCushion:
            'No retained cushion is configured, so no cushion cap applies.',
        objectiveSpeedVsMonthlyNet:
            'This optimum ranks by speed to funded, not by expected monthly net.',
        payoutPolicyDiffers:
            "The headline's documented payout request is {headline}, but this number used the payout-size optimum of {engine}.",
        personalCap: 'Capped by your personal max risk per trade of {cap}.',
        planRulesChanged:
            "This plan's rules changed since the advice was computed; refresh it.",
        remainingTargetCap:
            'Capped at the {remaining} remaining to the profit target.',
        retainedCushionBasis:
            "Retained cushion is the larger of the rulebook's {rulebook} and D4's {d4}.",
        staleAdvice:
            'This advice is from the {date} snapshot and is stale; rung amounts are withheld.',
        suspended:
            'This account is suspended, so no sizing, daily plan or payout advice is given.',
        wholeContractPlacement:
            'Placed as {contracts, plural, one {# whole contract} other {# whole contracts}}, rounded down from the documented risk.',
        withinNoise:
            'The {gap} gap is within {threshold} of noise; treat these as the same.',
        wouldTriggerLive:
            'This would trigger a live-account transition: {trigger}.',
    },
} as const;
