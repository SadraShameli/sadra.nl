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
