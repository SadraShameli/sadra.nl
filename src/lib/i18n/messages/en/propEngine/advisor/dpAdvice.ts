export const propEngineAdvisorDpAdviceMessages = {
    gap: {
        consistencyGridTruncates:
            'The consistency rule stops the DP cushion grid at {top}, which truncates any state above it.',
        continuousRiskAssumed:
            'Risk was solved in continuous dollars (no instrument and stop), so it is not placed in whole contracts.',
        dayStopRuleNotModeled:
            'The documented day stop rule is not modeled by the funded DP.',
        evalGridMisaligned:
            'The eval drawdown {drawdown} is not a whole multiple of the {step} cushion step; informational only.',
        stateAtGridTop:
            'Your state sits at the top of the DP grid, so its risk is clamped there.',
    },
    gateFailure: {
        'below-best-flat': 'the gate run is below the best flat policy',
        'instrument-mismatch':
            'the gate run used a different instrument than its flat baseline',
        'no-gate-run': 'no gate run is recorded for this plan',
        'payout-policy-mismatch':
            'the gate run used a different payout policy than its flat baseline',
        'retained-cushion-mismatch':
            'the gate run used a different retained cushion than its flat baseline',
        'solve-not-converged': 'the gate run solve did not converge',
        'stale-tree':
            'the gate run is not dated after the recorded engine audit, or has no engine reference',
        'stop-mismatch':
            'the gate run used a different stop than its flat baseline',
    },
    gateFailureWithResult: '{failure}: {result}',
    gateMetric: {
        'credit-free': 'credit-free',
        'credit-inclusive': 'credit-inclusive',
    },
    gateResult: {
        belowFlat: '{ratio}x best flat ({metric})',
        belowFlatAmounts: '{dp} against a best flat of {flat} ({metric})',
        cushion: 'DP retained cushion {dp} against the flat baseline {flat}',
        exitCode: 'exit {code}',
        iterations: '{count} of {minimum} iterations',
        solveCapReached: 'solve-cap-reached',
        unconvergedLevels:
            '{count, plural, one {# unconverged funded level} other {# unconverged funded levels}}',
    },
    ineligible: {
        'eval-phase':
            '{plan}: eval phase is not DP-eligible (intraday-trailing drawdown, an eval daily loss limit that scales continuously with peak-day-close profit (PeakProfitShare), or an eval tier keyed on the intraday peak (TierBasis.PeakIntradayProfit), which the eval DP does not track).',
        'funded-phase':
            '{plan}: funded phase is not DP-eligible (intraday-trailing drawdown, a funded daily loss limit that scales continuously with peak-day-close profit (PeakProfitShare), no drawdown lock / ReleaseFloor payout effect, or a payout cap keyed on cumulative qualifying days (QualifyingDaysMilestonePayoutCap)).',
        'instant-funded':
            '{plan} is instant-funded, so there is no eval phase for the DP to solve. Use a fixed funded-phase policy sweep instead (cli prop optimize funded).',
    },
    modelGap: {
        calendarWeekInactivity:
            'closes its funded phase for an empty {sessions}-session calendar week, which this exact DP does not model (it tracks only Plan.maxConsecutiveIdleDays as a rolling idle-day count): a nonzero idle-day probability closes zero accounts here for inactivity',
        fundedGridSaturation:
            "its funded replay reports {share} of funded trial-days with a cushion or post-payout balance at or above this DP's grid top (N-86): those days are clamped to the top cell, which distorts both the predicted value and the policy there, so trust the empirical run over the DP-predicted rate",
        lifetimeDollarCap:
            'has a lifetime payout-dollar cap of {cap} (maxLifetimePayoutDollars) that this DP ignores entirely: it never restores FundedCycleTracker.cumulativePayout from any state, so it is optimistic about payouts past that total',
        payoutCountTier:
            "has a payout-count-tiered payout cap tier starting at payout #{payout}, beyond this DP's payout-count regime cap of {cap}, and payout counts past the cap saturate at the cap bucket inside it, so that tier is not modeled exactly",
        payoutFloorRelease:
            "resets its funded drawdown floor to breakeven on every payout (PayoutFloorEffect.ReleaseFloor), and at this DP's default grid its predicted rate overstated its own empirical replay on TopStep plans (audit N-89). The eval half of that gap, the eval DP crediting a pass by interpolating between cushion nodes, is no longer present: the eval DP values every cushion exactly. Re-measured after that change (2026-10-02, default grid), the predicted rate still overstated the replay by 20% on TopStep No-fee Standard and 5% on FTMO Growth, all of it in the funded half, which is not fixed yet: trust the empirical replay over the predicted rate, and compare the result against the best flat row from optimize funded",
        payoutTriggeredLock:
            "locks its funded drawdown only on the first payout (no profit trigger), so its floor can trail without bound before that payout while this DP's pre-lock offset grid stops at a fixed multiple of the drawdown. Offsets past it saturate at the top bucket, so the DP understates the balance (and the first payout) in those rare high-profit states before the first payout, making it slightly pessimistic",
    },
    planGap: 'This plan: {gap}.',
    samplesUnavailable: {
        'eval-day-past-horizon': 'the account is past the DP eval horizon',
        'eval-elapsed-days-missing':
            'the snapshot has no elapsed eval days to place the state on the DP day axis',
        'eval-rows-suppressed': 'eval rows are only shown for a validated plan',
        'eval-state-unreached': 'the DP never reaches this eval state',
        'funded-cycle-counts-invalid':
            'the rebuilt funded cycle has an invalid count',
        'funded-level-unreachable':
            'the rebuilt funded state is at a level this plan can never reach',
        'not-eligible': 'the plan is not DP-eligible',
    },
} as const;
