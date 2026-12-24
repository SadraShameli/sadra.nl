export const rulebookFieldMessages = {
    alerts: {
        dayLossBankrollFraction: {
            hint: 'Warn when one day loses more than this share of your available bankroll.',
            label: 'Large day loss warning',
        },
        evalDaysRemainingWarning: {
            hint: 'Warn when an eval has this many days or fewer left.',
            label: 'Eval days remaining warning',
        },
        evalNearFloorDrawdownFraction: {
            hint: 'Warn when the eval cushion is below this share of the drawdown.',
            label: 'Eval near-floor warning',
        },
        firmProfitConcentrationCount: {
            hint: 'Warn when this many funded accounts in profit sit at one firm. No firm publishes a threshold.',
            label: 'Firm concentration warning (accounts)',
        },
        firmProfitConcentrationShare: {
            hint: 'Warn when one firm holds this share of your withdrawable profit. No firm publishes a threshold.',
            label: 'Firm concentration warning (share)',
        },
        fundedNearFloorRiskMultiple: {
            hint: 'Warn when the funded cushion is below this many funded risks.',
            label: 'Funded near-floor warning (x risk)',
        },
        payoutReadyLossFraction: {
            hint: 'Critical alert when a payout-ready account loses more than this share of its withdrawable.',
            label: 'Payout-ready drop alert',
        },
        payoutReadyRiskAboveRungCents: {
            hint: 'Warn when a payout-ready account risks more than its documented rung by over this amount.',
            label: 'Payout-ready risk above rung warning',
        },
    },
    bankroll: {
        accountsPerSession: {
            hint: 'Accounts you trade side by side in one session, for net per screen hour.',
            label: 'Accounts per session',
        },
        dailyAccountCapacity: {
            hint: 'Most accounts you can trade in a day. A copy group counts once.',
            label: 'Accounts you can trade per day',
        },
        defaultRoundBudgetCents: {
            hint: 'The budget a new round of purchases starts with.',
            label: 'Default round budget',
        },
        lossRiskThreshold: {
            hint: "Highest chance you accept that a batch of attempts pays back less than it cost. The video author uses 0.5% (the video author's choice, not a default).",
            label: 'Loss-risk threshold',
        },
        objectiveSwitchCents: {
            hint: 'Below this available bankroll, the plan to buy next is ranked by the lowest loss risk. Eval rungs, funded risk and advice headlines never change.',
            label: 'Rank by loss risk below',
        },
        roundGapDays: {
            hint: 'Purchases this many days apart are suggested as separate rounds.',
            label: 'Days between rounds',
        },
        sessionHoursPerDay: {
            hint: 'Hours you spend trading in a day, for net per screen hour.',
            label: 'Screen hours per day',
        },
    },
    display: {
        nextPayoutHighlightDays: {
            hint: 'A funded account whose next payout is expected within this many calendar days is marked soon on the account list. It also needs most simulated trials to reach a payout.',
            label: 'Mark a next payout as soon within (days)',
        },
    },
    eval: {
        generalDerivation: {
            escalation: {
                hint: 'Each next rung is this multiple of the previous one.',
                label: 'Rung escalation (x)',
            },
            firstRungFraction: {
                hint: 'Rung 1 risks this share of the day-start cushion.',
                label: 'First rung',
            },
        },
        maxRiskDailyCapMultiple: {
            hint: 'Max-risk mode only: the daily cap is this multiple of the risk. Must be at least the rr.',
            label: 'Daily cap multiple (x risk)',
        },
        mffSearchFractions: {
            hint: 'MFF search ladder only: rung fractions of the cushion, separated by commas, summing to 1.',
            label: 'MFF search rung fractions',
        },
        roundingStepCents: {
            hint: 'Rungs are rounded down to this step.',
            label: 'Rung rounding step',
        },
    },
    execution: {
        maxTradesPerWindow: {
            hint: 'Trades per trading window per account.',
            label: 'Max trades per window',
        },
    },
    funded: {
        riskCents: {
            hint: 'Fixed risk per funded trade, not a percentage of the cushion.',
            label: 'Funded risk per trade',
        },
        stopRule: {
            k: {
                hint: 'Stop the funded day after this many losses.',
                label: 'Losses before stopping',
            },
            targetCents: {
                hint: 'Stop the funded day once it is up this much.',
                label: 'Day profit target',
            },
        },
        takeProfitCents: {
            hint: 'Take profit per funded trade.',
            label: 'Funded take profit',
        },
        tradesPerDayMax: {
            hint: 'Most funded trades in one day.',
            label: 'Funded trades per day',
        },
    },
    live: {
        cushionPercent: {
            postLock: {
                hint: 'Live risk as a share of the cushion once the drawdown has locked.',
                label: 'Live risk after lock',
            },
            preLock: {
                hint: 'Live risk as a share of the cushion before the drawdown locks.',
                label: 'Live risk before lock',
            },
        },
    },
    payout: {
        requestCents: {
            hint: 'The payout you request. A firm minimum above it wins.',
            label: 'Payout request',
        },
        retainedCushionCents: {
            hint: 'Cushion left after every payout. At least {minimum} unless the override below is on.',
            label: 'Retained cushion',
        },
    },
    plausibility: {
        strongMaxExpectancyR: {
            hint: 'Expectancy per trade up to this is called strong; above it, implausible. 70% at 1:1 is 0.4R.',
            label: 'Strong edge up to (R per trade)',
        },
        typicalMaxExpectancyR: {
            hint: 'Expectancy per trade up to this is called typical. 40% at 1:2 is 0.2R.',
            label: 'Typical edge up to (R per trade)',
        },
    },
    review: {
        fundedStaleDays: {
            hint: 'Funded advice is stale after this many days without a snapshot.',
            label: 'Funded snapshot stale after (days)',
        },
        monthlyPayoutTargetCents: {
            hint: 'Drawn as a target line on the monthly statement.',
            label: 'Monthly payout target',
        },
        targetMonthlyMultiple: {
            hint: 'Monthly payouts divided by monthly spend that you aim for.',
            label: 'Target monthly multiple (x spend)',
        },
    },
    samples: {
        minClosedRounds: {
            hint: 'Closed purchase rounds before round results are called adequate.',
            label: 'Closed rounds before a rate is adequate',
        },
        minEndedAccounts: {
            hint: 'Ended accounts before a purchase-cohort multiple is called adequate. Blank falls back to the funded-accounts threshold.',
            label: 'Ended accounts before a rate is adequate',
        },
        minEvalAttempts: {
            hint: "Ended eval attempts before the pass rate is called adequate. The video author uses 50 (the video author's choice, not a default).",
            label: 'Eval attempts before a rate is adequate',
        },
        minFundedAccounts: {
            hint: "Funded accounts before the payout rate is called adequate. The video author uses 50 (the video author's choice, not a default).",
            label: 'Funded accounts before a rate is adequate',
        },
        minTrades: {
            hint: 'Journal trades before the measured win rate is called adequate.',
            label: 'Trades before a rate is adequate',
        },
    },
    strategy: {
        rr: {
            hint: 'Reward to risk of every trade.',
            label: 'Reward to risk (rr)',
        },
        tradesPerDayMax: {
            hint: 'Most trades in one day, and the most eval ladder rungs.',
            label: 'Trades per day',
        },
        winrate: {
            hint: 'Your win rate.',
            label: 'Win rate',
        },
    },
} as const;
