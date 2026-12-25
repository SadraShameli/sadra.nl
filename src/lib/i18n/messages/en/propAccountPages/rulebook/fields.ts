export const rulebookFieldMessages = {
    alerts: {
        dayLossBankrollFraction: {
            hint: 'Warns when you lose more than this part of your bankroll in one day.',
            label: 'Large loss in a day',
        },
        evalDaysRemainingWarning: {
            hint: 'Warns when an eval has this many days left or fewer.',
            label: 'Few eval days left (days)',
        },
        evalNearFloorDrawdownFraction: {
            hint: 'Warns when less than this part of the eval drawdown is left.',
            label: 'Eval almost lost',
        },
        firmProfitConcentrationCount: {
            hint: 'Warns when this many funded accounts with profit are at one firm.',
            label: 'Many accounts at one firm',
        },
        firmProfitConcentrationShare: {
            hint: 'Warns when one firm holds this part of the profit you can take out.',
            label: 'Much profit at one firm',
        },
        fundedNearFloorRiskMultiple: {
            hint: 'Warns when a funded account survives fewer losses than this.',
            label: 'Funded account almost lost (losses)',
        },
        payoutReadyLossFraction: {
            hint: 'Warns when an account that is ready for a payout loses more than this part of it.',
            label: 'Losing a payout that was ready',
        },
        payoutReadyRiskAboveRungCents: {
            hint: 'Warns when you risk this much more than your rules on an account that is ready for a payout.',
            label: 'Too much risk before a payout',
        },
    },
    bankroll: {
        accountsPerSession: {
            hint: 'Used for the net per screen hour.',
            label: 'Accounts at the same time',
        },
        dailyAccountCapacity: {
            hint: 'A copy group counts once.',
            label: 'Accounts you can trade per day',
        },
        defaultRoundBudgetCents: {
            hint: 'A new round starts with this budget.',
            label: 'Budget per round',
        },
        lossRiskThreshold: {
            hint: 'The highest chance you accept that your attempts pay back less than they cost. Example: 0.5%.',
            label: 'Accepted loss risk',
        },
        objectiveSwitchCents: {
            hint: 'Below this bankroll, plans with the lowest chance of a loss come first.',
            label: 'Safest plans first below',
        },
        roundGapDays: {
            hint: 'Accounts bought this many days apart belong to different rounds.',
            label: 'Days between rounds',
        },
        sessionHoursPerDay: {
            hint: 'Used for the net per screen hour.',
            label: 'Screen hours per day',
        },
    },
    display: {
        nextPayoutHighlightDays: {
            hint: 'Accounts with a payout expected within this many days get the mark “soon”.',
            label: 'Payout “soon” within (days)',
        },
    },
    eval: {
        generalDerivation: {
            escalation: {
                hint: 'Each next risk is this many times the one before it.',
                label: 'Increase per step (×)',
            },
            firstRungFraction: {
                hint: 'The first trade of the day risks this part of the cushion.',
                label: 'First step',
            },
        },
        maxRiskDailyCapMultiple: {
            hint: 'You stop for the day at this many times your risk. At least your reward to risk.',
            label: 'Stop for the day at a profit of (× risk)',
        },
        mffSearchFractions: {
            hint: 'Parts of the cushion with commas between them, together 100%. Only used for the fixed steps of MFF Rapid.',
            label: 'Risk per step (MFF Rapid)',
        },
        roundingStepCents: {
            hint: 'Risks are rounded down to a multiple of this amount.',
            label: 'Round to',
        },
    },
    execution: {
        maxTradesPerWindow: {
            hint: 'For each account.',
            label: 'Trades per window, at most',
        },
    },
    funded: {
        riskCents: {
            hint: 'A fixed amount, not a part of the cushion.',
            label: 'Risk per trade',
        },
        stopRule: {
            k: {
                hint: 'You stop for the day after this many losses.',
                label: 'Losses before stopping',
            },
            targetCents: {
                hint: 'You stop for the day at this profit.',
                label: 'Profit to stop at',
            },
        },
        takeProfitCents: {
            hint: 'What you win on a winning trade.',
            label: 'Take profit per trade',
        },
        tradesPerDayMax: {
            hint: 'The most trades in one day.',
            label: 'Trades per day',
        },
    },
    live: {
        cushionPercent: {
            postLock: {
                hint: 'Part of the cushion per trade, once the drawdown limit stays where it is.',
                label: 'Risk with a fixed drawdown',
            },
            preLock: {
                hint: 'Part of the cushion per trade, while the drawdown limit still moves up.',
                label: 'Risk with a moving drawdown',
            },
        },
    },
    payout: {
        requestCents: {
            hint: 'If the minimum of the firm is higher, that amount is used.',
            label: 'Amount per payout',
        },
        retainedCushionCents: {
            hint: 'What stays in the account after a payout. At least {minimum}, unless you allow less.',
            label: 'Cushion you keep',
        },
    },
    plausibility: {
        strongMaxExpectancyR: {
            hint: 'Up to this result per trade is strong, above it is too good to be true. Winning 70% at 1:1 is 0.4R.',
            label: 'Strong up to (R per trade)',
        },
        typicalMaxExpectancyR: {
            hint: 'Up to this result per trade is normal. Winning 40% at 2:1 is 0.2R.',
            label: 'Normal up to (R per trade)',
        },
    },
    review: {
        fundedStaleDays: {
            hint: 'After this many days you need a new balance for advice.',
            label: 'Balance too old after (days)',
        },
        monthlyPayoutTargetCents: {
            hint: 'Shown as a line in the monthly chart.',
            label: 'Payouts per month',
        },
        targetMonthlyMultiple: {
            hint: 'Payouts divided by spend. 3 means that you get back three times what you spend.',
            label: 'Return per month (× spend)',
        },
    },
    samples: {
        minClosedRounds: {
            hint: 'With fewer rounds the result can be luck.',
            label: 'Closed rounds',
        },
        minEndedAccounts: {
            hint: 'With fewer accounts the result can be luck. Empty uses the number of funded accounts.',
            label: 'Ended accounts',
        },
        minEvalAttempts: {
            hint: 'With fewer evals your pass rate can be luck. Example: 50.',
            label: 'Eval attempts',
        },
        minFundedAccounts: {
            hint: 'With fewer accounts your payouts can be luck. Example: 50.',
            label: 'Funded accounts',
        },
        minTrades: {
            hint: 'With fewer trades your win rate can be luck.',
            label: 'Trades in your journal',
        },
    },
    strategy: {
        rr: {
            hint: 'With 2 you win twice as much as you risk.',
            label: 'Reward to risk',
        },
        tradesPerDayMax: {
            hint: 'The most trades in one day, and the most steps of a ladder.',
            label: 'Trades per day',
        },
        winrate: {
            hint: 'How many of your trades you win.',
            label: 'Win rate',
        },
    },
} as const;
