export const propEngineAdvisorDpAdviceMessages = {
    gap: {
        consistencyGridTruncates:
            'balances with more than {top} above the drawdown limit count as {top}',
        continuousRiskAssumed: 'risks are not rounded to whole contracts',
        dayStopRuleNotModeled: 'your rule to stop for the day does not count',
        evalGridMisaligned:
            'the eval drawdown of {drawdown} does not divide evenly by {step}',
        stateAtGridTop: 'your balance is higher than was calculated',
    },
    gateFailure: {
        'below-best-flat': 'a fixed risk does better',
        'instrument-mismatch': 'another instrument was used',
        'no-gate-run': 'this plan has not been checked',
        'payout-policy-mismatch': 'another payout amount was used',
        'retained-cushion-mismatch': 'the check used another cushion',
        'solve-not-converged': 'the check was not finished',
        'stale-tree': 'the check is from before the last change',
        'stop-mismatch': 'another stop was used',
    },
    gateFailureWithResult: '{failure}: {result}',
    gateMetric: {
        'credit-free': 'paid out',
        'credit-inclusive': 'with the last open payout',
    },
    gateResult: {
        belowFlat: '{ratio}× the best fixed risk ({metric})',
        belowFlatAmounts:
            '{dp} instead of {flat} with the best fixed risk ({metric})',
        cushion: 'cushion {dp} instead of {flat}',
        exitCode: 'error {code}',
        iterations: '{count} of {minimum} rounds',
        solveCapReached: 'stopped too early',
        unconvergedLevels:
            '{count, plural, one {# level not finished} other {# levels not finished}}',
    },
    ineligible: {
        'eval-phase':
            'the eval rules of {plan} are too complex for this calculation',
        'funded-phase':
            'the funded rules of {plan} are too complex for this calculation',
        'instant-funded': '{plan} has no eval',
    },
    modelGap: {
        calendarWeekInactivity:
            'the account can close after a week without a trade ({sessions} trading days), which does not count here',
        fundedGridSaturation:
            'on {share} of the funded days the balance is higher than was calculated',
        lifetimeDollarCap:
            'the plan pays out at most {cap} in total, which does not count here',
        payoutCountTier:
            'the payout limit changes at payout {payout}, but only the first {cap} payouts count',
        payoutFloorRelease:
            'after a payout the drawdown limit goes back to the start, which makes this result a bit too high',
        payoutTriggeredLock:
            'the drawdown limit only stays put after the first payout, which makes this result a bit too low',
    },
    planGap: 'This plan: {gap}.',
    samplesUnavailable: {
        'eval-day-past-horizon': 'the eval is longer than was calculated',
        'eval-elapsed-days-missing': 'fill in how many days the eval has taken',
        'eval-rows-suppressed': 'this plan has not been checked',
        'eval-state-unreached': 'your balance is not in the calculation',
        'funded-cycle-counts-invalid':
            'the days since your last payout cannot be right',
        'funded-level-unreachable':
            'your number of payouts is not possible with this plan',
        'not-eligible': 'the rules of this plan are too complex',
    },
} as const;
