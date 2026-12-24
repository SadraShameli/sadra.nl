export const NO_PASS_DAYS_REASON =
    'No simulated attempt passed the evaluation, or the plan has no evaluation.';

export const NO_EVAL_PHASE_REASON =
    'Instant-funded plan: there is no eval phase.';

export const NO_COST_ROI_REASON =
    'Nothing was spent, so a return on cost has no ratio.';

export const NO_FUNDED_ACCOUNT_REASON =
    'No simulated account reached the funded stage.';

export const NO_SCREEN_HOUR_REASON =
    'The monthly net is not a finite figure, so it has no rate per screen hour.';

export const NO_PASS_REASON = 'No simulated attempt passed the evaluation.';

export const NO_PAYOUT_REASON = 'No simulated account reached a payout.';

export const NO_TRADE_REASON = 'No simulated trade was taken.';

export const MISSING_REASON = {
    accountLostChance:
        'No simulated trial reached a payout from this state, or a newer payout needs a new snapshot first.',
    atRiskShare:
        'The cushion of this account is zero or below, so no share can be given.',
    attemptCost: 'No attempt has ended yet, so there is no cost per attempt.',
    attemptValue:
        'Needs a measured pass rate, a decided funded account and an attempt cost.',
    averagePayout: 'No decided funded account has been paid yet.',
    bankroll: 'Your bankroll buys no attempt of this plan.',
    baselineRun: 'There is no baseline run to compare with.',
    batchInputs: 'These inputs give no figure for the batch.',
    budgetAttempt: 'This budget does not buy one attempt.',
    bustSplit:
        'Your violations or decision log could not be loaded, so busts are not split.',
    contractCap: 'No contract limit applies here.',
    copySplit: 'This split could not be placed; the row says why.',
    copySplitDays:
        'No simulated attempt passed, or this split could not be placed.',
    copySplitFee: 'This split has no fees, or it could not be placed.',
    drawdownDuration: 'No simulated path had a finished drawdown to measure.',
    edge: 'The strategy has no edge above breakeven, so no number of trades proves one.',
    engine: 'The simulation of this plan gave no figure.',
    feeEquivalent:
        'The fee equivalent needs a retry fee above zero and a drawdown.',
    firmActivity: 'No dated activity is recorded at this firm yet.',
    firmPayoutDate: 'This firm has not paid out yet.',
    firmPurchase: 'No account was bought at this firm yet.',
    firmSpend: 'Nothing was spent here, so there is no multiple.',
    fundedCost: 'No account has been funded yet.',
    fundedDecided: 'No funded account is old enough or closed yet.',
    fundedSurvival: 'No account has been funded yet.',
    growth: 'The month before has no payouts to compare with.',
    impliedAttempts:
        'The plan has no evaluation list price to divide the spend by.',
    leverValue: 'This lever has no value of its own.',
    listPrice: 'No list price is known for this fee on this plan.',
    liveFloor:
        'The floor of this live account is not modeled, or a newer payout moved it.',
    liveRiskUnits: 'No live risk amount is modeled for this account.',
    liveRule: 'No such rule is documented for the live stage of this plan.',
    lossOutcome: 'These inputs give no figure.',
    minimumBudget:
        'No budget can be given for these outcomes and this threshold.',
    minStop: 'No contract limit applies, so any stop fits.',
    monthSpend: 'Nothing was spent in this period, so there is no multiple.',
    nextSlotBatchLoss:
        'The bankroll is not set or buys no attempt of this plan.',
    nextSlotNet: 'This plan is not simulated; the reason is listed with it.',
    nextSlotOptimum: 'No payout-size optimum was found for this plan.',
    nextSlotScreenHour: 'No screen time is known for this plan.',
    payoutDates: 'No payout of this firm has both dates yet.',
    payoutMean: 'No payout is in this group.',
    planCap: 'The firm shares no cap between plans.',
    planUnresolved: 'The stored plan can no longer be resolved.',
    pricedAttempt: 'The attempt costs nothing, so there is no ratio.',
    projection: 'The projection gave no figure for this row.',
    ranked: 'This plan is not in the ranking.',
    rebuyLag: 'No replacement on this plan has been measured yet.',
    riskPerPass:
        'An instant-funded plan has no evaluation, or no trade passes it.',
    roundCloses: 'No closed round at this firm has a multiple yet.',
    roundCycle: 'The round has no payout to close its cycle yet.',
    roundEnded: 'No account of this round has ended with spend yet.',
    roundSpend: 'Nothing was spent in this round, so there is no multiple.',
    sampleRange: 'There are too few simulated accounts for a range.',
    sessionsToFunded:
        'No account has passed its evaluation with known dates yet.',
    simulatedFinite: 'No simulated trial gives a finite figure.',
    sizedLeftover:
        'The size is held at the contract limit, so nothing is left over to size.',
    sizedStop:
        'There is no stop distance that risks exactly this amount at this size.',
    target: 'You have set no monthly payout target or multiple in your rulebook.',
    whatIf: 'Nothing is spent in this example, so there is no multiple.',
    withdrawableShare: 'Nothing is withdrawable at any firm.',
    workspaceAlerts: 'The alerts have not been computed yet.',
} as const;
