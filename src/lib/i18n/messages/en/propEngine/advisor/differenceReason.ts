export const propEngineAdvisorDifferenceReasonMessages = {
    cause: {
        'no-gate-run': 'it has not been checked yet',
        'retained-cushion-mismatch': 'another cushion was used',
        'solve-cap-reached': 'the calculation was not finished',
        'stale-tree': 'the check is out of date',
    },
    override: {
        beyondNoise: 'your payout amount earns more than the best one found',
        figures:
            '{overrideNet} with payouts of {overrideRequest}, {optimumNet} with {optimumRequest}; chance to lose the account {overrideBust} and {optimumBust}; {cushion} stays in the account ({basis}).',
        fromStart:
            'Over {days} funded days {comparison}. Net per month: {figures}',
        fromState:
            'Over {days} funded days {comparison}. Expected in total: {figures}',
        moreBust:
            'your payout amount earns more than the best one found, but loses the account more often',
        underperforms: 'your payout amount earns less than the best one',
    },
    refusal: {
        'flat-below-one-contract':
            'the risk from your rules is too small for one contract at this stop',
        'no-candidates': 'there is nothing to compare for this plan and stop',
        'payout-override-rejected':
            'your own payout amount is not valid, so the one from your rulebook is used',
    },
    text: {
        aggressiveOptimumChurn:
            'The firm may see this as trading too aggressively: “{quote}”',
        assumedInputs: 'You left something empty, so a standard value is used.',
        candidatesLeftOut:
            '{count, plural, one {# risk} other {# risks}} left out.',
        ceilingCap: 'You stop at {ceiling} profit today.',
        consistencyCap:
            'More than {maximum} profit today would delay your payout.',
        consistencyNotEvaluated: 'This plan has no consistency rule.',
        cushionCap: 'Capped at the {cushion} left above the drawdown limit.',
        dailyLossCap: 'You can lose at most {limit} on a day.',
        documentedLadderNeverFunded:
            'Your ladder never passed in {sims} simulations.',
        documentedLadderNotScored:
            'Your ladder was not compared ({sims} simulations).',
        dpGridMisaligned:
            'The drawdown of {drawdown} does not divide evenly by {step}, so this is an estimate.',
        dpGridSaturation: 'Your balance is so high that this is less precise.',
        dpIneligible: 'This cannot be calculated: {reason}',
        dpModelGap: 'This calculation leaves something out: {gap}',
        dpNotValidated: 'Not checked ({cause}).',
        dpObjectiveMismatch: 'This was calculated for another goal.',
        dpPayoutPolicyMismatch:
            'This was calculated with another payout amount.',
        dpStateUnreached: 'Day {day} is further than was calculated.',
        engineInputsRefused: 'This cannot be calculated: {refusal}.',
        engineLadderNeverFunded:
            'Even the best ladder never passed in {sims} simulations.',
        firmMinimumAboveRequest:
            'The minimum of the firm is {minimum}, more than your {requested}.',
        flatRiskIgnoresState:
            'Your rule always risks {documented}. For one trade {optimum} would be better now ({gap}).',
        freshStartApproximation:
            'Calculated for a new account, not for your balance.',
        gapExact: 'an exact difference',
        gapInStandardErrors: '{count} times the margin',
        horizonCreditOneRequest:
            'Only one payout that is still open after {days} days is counted.',
        liveFloorMinimumTrade:
            'Your live account is at its drawdown limit. The smallest trade is {isPlaced, select, yes {one contract at your stop} other {one cent}}, {risk} of risk, and any loss costs you the account. You can also stop trading.',
        liveFloorMinimumTradeLimited:
            '{trade} Your limits leave only {affordable} of risk.',
        liveFloorMinimumTradeRefused:
            '{trade} Your limits leave no room for it.',
        liveModelApproximation: 'The general live rules of the firm are used.',
        liveNotModeled: 'The live rules of this firm are not known.',
        liveTriggersNotChecked:
            'It is not checked when the firm moves an account to live, so the figures can be too high.',
        noCushion:
            'Nothing is left above the drawdown limit, so there is no room for a trade.',
        objectiveSpeedVsMonthlyNet:
            'This is the fastest choice, not the one with the highest net per month.',
        payoutPolicyDiffers:
            'Your payout amount is {headline}, but this uses {engine}.',
        personalCap: 'Your own limit is {cap} per trade.',
        planRulesChanged:
            'The rules of the plan changed. Calculate the advice again.',
        remainingTargetCap: 'Only {remaining} is left to the profit target.',
        retainedCushionBasis:
            'The cushion that stays is the larger of {rulebook} (your rulebook) and {d4} (the plan).',
        staleAdvice:
            'Your balance is from {date} and too old, so no amounts are shown.',
        suspended: 'This account is suspended, so there is no advice.',
        wholeContractPlacement:
            'Rounded down to {contracts, plural, one {# whole contract} other {# whole contracts}}.',
        withinNoise:
            'The difference of {gap} is less than {threshold}, so they are equally good.',
        wouldTriggerLive: 'This would move the account to live: {trigger}.',
    },
} as const;
