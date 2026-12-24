export const propToolsSharedMessages = {
    accountsPassedChart: {
        caption: '# accounts passed',
        probability: 'Probability',
    },
    column: {
        accounts: 'Accounts',
        bust: 'Bust%',
        cycleNet: 'Cycle net',
        days: 'Days',
        daysP50: 'Days P50',
        evalPass: 'Eval pass',
        firm: 'Firm',
        fundedSurvive: 'Funded survive',
        instrument: 'Instrument',
        monthlyNet: 'Monthly net',
        monthlyNetScore: 'Monthly net score',
        netPerScreenHour: '$/screen hour',
        noPayout: 'P(no payout)',
        plan: 'Plan',
        roi: 'ROI',
        scenario: 'Scenario',
    },
    dayStop: {
        compact: {
            'after-k-losses': 'Stop {losses}L',
            'after-target': 'Stop ${dollars}',
            'day-green': 'Stop when green',
            'first-win': 'Stop on win',
            none: 'Take all',
        },
        kind: {
            'after-k-losses': 'Stop after K losses',
            'after-target': 'Stop after $ target',
            'day-green': 'Stop when day is green',
            'first-win': 'Stop after first win',
            none: 'No stop',
        },
        label: 'Day stop rule',
        losses: 'K losses',
        prose: {
            'after-k-losses':
                'stops after {losses, plural, one {# loss} other {# losses}}',
            'after-target': 'stops at {amount} of profit',
            'day-green': 'stops once the day is green',
            'first-win': 'stops after the first win',
            none: 'no day stop',
        },
        targetDollars: 'Target dollars',
    },
    discount: {
        activation: 'Activation fee discount',
        eval: 'Eval fee discount',
        matchEval: 'Match eval',
        monthlySubscription: 'Monthly subscription discount',
        rebuyNote:
            'The percentage also prices every re-buy after a failed attempt, so a code whose repeat purchases cost more than its first purchase under-prices those retries (for example every FundedNext RAPID retry, and FNFLEX retries from the 3rd purchase).',
        reset: 'Reset fee discount',
    },
    fees: {
        noActivation: 'no activation fee',
        noEval: 'no eval fee',
        noMonthlySubscription: 'no monthly subscription',
        noReset: 'no reset fee',
        rebuyOnly: 'no reset, re-buy at {fee}',
        retry: {
            rebuy: 'Up to {retries, plural, one {# re-buy} other {# re-buys}} at {fee} each when an attempt busts or times out; a re-buy is a new account.',
            reset: 'Up to {retries, plural, one {# reset} other {# resets}} at {fee} each when an attempt busts or times out.',
        },
    },
    fieldLabel: {
        fundedHorizonDays: 'Funded horizon (trading days)',
        instrument: 'Instrument (contract-limit enforcement)',
        payoutRequestOverride: 'Payout request size ($)',
        rebuyLagDays: 'Rebuy lag (trading days)',
        retainedCushionRequest: 'Retained cushion on payout ($)',
        stopPoints: 'Stop distance (points)',
    },
    firmPlan: {
        firm: 'Firm',
        plan: 'Plan & account size',
        terms: 'Target {target} · drawdown {drawdown}',
    },
    firstPayoutGate: {
        balance: 'balance at least {amount}',
        perCycle: '{amount}/cycle',
        profit: '{amount} profit',
    },
    linkNotice: {
        lab: 'The lab scenarios in this link or saved scenario were rejected ({issue}), so the scenarios shown did not come from it.',
        parameter:
            'The {parameter, select, ds {day stop rule} dp {eval ladder} other {portfolio}} in this link or saved scenario was refused ({issue}), so the {parameter, select, ds {day stop rule} dp {eval ladder} other {portfolio}} shown did not come from it.',
    },
    missingReason: {
        accountLostChance:
            'No simulated trial reached a payout from this state, or a newer payout needs a new snapshot first.',
        atRiskShare:
            'The cushion of this account is zero or below, so no share can be given.',
        attemptCost:
            'No attempt has ended yet, so there is no cost per attempt.',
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
        drawdownDuration:
            'No simulated path had a finished drawdown to measure.',
        edge: 'The strategy has no edge above breakeven, so no number of trades proves one.',
        engine: 'The simulation of this plan gave no figure.',
        feeEquivalent:
            'The fee equivalent needs a retry fee above zero and a drawdown.',
        firmPayoutDate: 'This firm has not paid out yet.',
        firmSpend: 'Nothing was spent here, so there is no multiple.',
        fundedCost: 'No account has been funded yet.',
        fundedDecided: 'No funded account is old enough or closed yet.',
        fundedSurvival: 'No account has been funded yet.',
        growth: 'The month before has no payouts to compare with.',
        impliedAttempts:
            'The plan has no evaluation list price to divide the spend by.',
        leverValue: 'This lever has no value of its own.',
        liveFloor:
            'The floor of this live account is not modeled, or a newer payout moved it.',
        liveRiskUnits: 'No live risk amount is modeled for this account.',
        lossOutcome: 'These inputs give no figure.',
        minimumBudget:
            'No budget can be given for these outcomes and this threshold.',
        minStop: 'No contract limit applies, so any stop fits.',
        monthSpend:
            'Nothing was spent in this period, so there is no multiple.',
        nextSlotBatchLoss:
            'The bankroll is not set or buys no attempt of this plan.',
        nextSlotNet:
            'This plan is not simulated; the reason is listed with it.',
        nextSlotOptimum: 'No payout-size optimum was found for this plan.',
        nextSlotScreenHour: 'No screen time is known for this plan.',
        noCostRoi: 'Nothing was spent, so a return on cost has no ratio.',
        noEvalPhase: 'Instant-funded plan: there is no eval phase.',
        noFundedAccount: 'No simulated account reached the funded stage.',
        noPass: 'No simulated attempt passed the evaluation.',
        noPassDays:
            'No simulated attempt passed the evaluation, or the plan has no evaluation.',
        noPayout: 'No simulated account reached a payout.',
        noScreenHour:
            'The monthly net is not a finite figure, so it has no rate per screen hour.',
        noTrade: 'No simulated trade was taken.',
        payoutMean: 'No payout is in this group.',
        planCap: 'The firm shares no cap between plans.',
        planUnresolved: 'The stored plan can no longer be resolved.',
        pricedAttempt: 'The attempt costs nothing, so there is no ratio.',
        projection: 'The projection gave no figure for this row.',
        ranked: 'This plan is not in the ranking.',
        rebuyLag: 'No replacement on this plan has been measured yet.',
        riskPerPass:
            'An instant-funded plan has no evaluation, or no trade passes it.',
        roundEnded: 'No account of this round has ended with spend yet.',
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
    },
    noDataTitle: 'No data yet',
    notEnforced: 'Not enforced',
    notSimulated: 'Not simulated, {label}: {issue}',
    openInSimulator: 'Open in the simulator',
    placedFundedRisk: {
        capped: 'Funded risk placed in whole contracts: {contracts} {symbol} at a {stop} point stop, {risk} per trade, capped at {limit}.',
        placed: 'Funded risk placed in whole contracts: {contracts} {symbol} at a {stop} point stop, {risk} per trade.',
    },
    planStats: {
        consistency: 'Consistency',
        consistencyEval: 'Eval {label}',
        consistencyFunded: 'Funded {label}',
        dailyLoss: 'Daily loss',
        dailyLossHard: '{limit} (hard, ends account)',
        drawdown: 'Drawdown',
        label: 'Plan rules',
        minDays: 'Min days',
        payout: 'Payout',
        ptdd: 'PT:DD',
        ptddValue: '{ratio} ({bench})',
    },
    pointValue: '{symbol} ({value}/pt)',
    ptddBench: {
        demanding: 'demanding',
        easy: 'easy',
        hard: 'hard',
        typical: 'typical',
    },
    ptddScale:
        '{hard} above {hardFloor}, {demanding} above {demandingFloor}, {typical} above {typicalFloor}, {easy} otherwise',
    riskDisplay: {
        accountDollars: 'Account dollars',
        evAtStake: 'EV at stake',
        evUnavailable: 'Fee equivalent (EV at stake unavailable)',
        feeEquivalent: 'Fee equivalent',
    },
    rungSizing: {
        label: {
            capToCushion: 'Cap to cushion',
            skipIfUnaffordable: 'Skip trade',
        },
        nonDefault: '{label}, eval and funded',
        outcome: {
            capToCushion:
                'a rung bigger than the room left before the drawdown floor or the daily loss limit is cut down to that room and still placed.',
            skipIfUnaffordable:
                'a rung bigger than the room left before the drawdown floor or the daily loss limit is not placed: the trade is skipped and the day ends.',
        },
        title: 'Unaffordable rung',
    },
    shareLink: {
        copied: 'Copied',
        failed: 'Could not copy',
        share: 'Share link',
    },
} as const;
