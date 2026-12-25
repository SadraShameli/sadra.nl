export const propToolsInputsMessages = {
    appliedLadder: {
        clear: 'Remove',
        clearLabel: 'Remove the eval ladder',
        lead: {
            applied: 'Eval ladder in use:',
            notUsedHere: 'Your eval ladder is not used on this page:',
        },
        summary: '{rungs} per trade, {stop}',
        summaryWithLossCap:
            '{rungs} per trade, {stop}, at most {losses} losses a day',
    },
    inputs: {
        advanced: 'More settings',
        commission: 'Commission ($)',
        commissionInfo:
            'What one trade costs in commission, in and out together.',
        compoundingStart: 'Starting capital ($)',
        compoundingStartInvalid: 'Enter an amount above 0.',
        compoundingStartPlaceholder: 'For example 2,500',
        contractCapped:
            'At most {amount} per trade in the eval: {limit} {size, select, micro {micro} other {mini}} contracts with a stop of {stop} points',
        contractFits:
            'Fits the contract limit of the eval with a stop of {stop} points',
        copyAccounts: 'Copied accounts',
        copyAccountsMax: 'At most {max} with {firm}',
        dayStopHint: 'When you stop trading for the day.',
        dayStopRule: 'Stop for the day',
        earlyWithdrawal: 'One-time early withdrawal',
        earlyWithdrawalInfo:
            'Take out up to {share} of the profit (at least {minimum}) once, before you have built the required buffer. It counts as your first payout and leaves little cushion.',
        fundedHorizonInfo:
            'How many trading days after passing the eval are simulated.',
        fundedResetNote: '{terms} The reset discount applies.',
        idleDay: 'Chance of a day without a trade (%)',
        idleDayInfo:
            'On such a day you take no trade, so everything takes longer. Some plans also close an account when you do not trade.',
        instrumentInfo:
            'With an instrument and a stop, your risk stays within the contract limit of the firm.',
        liveTransferHazard: 'Chance to go live after a payout (%)',
        liveTransferHazardInfo:
            'How often you expect the firm to move an account to live after a payout. This is your own guess, not a rule of the firm. Only Strategy lab, Bankroll and Funded optimizer use it.',
        maxAttempts: 'Attempts at most',
        maxEvalDays: 'Eval days at most',
        notTaken: 'Not used',
        payoutRequestHint:
            'Leave empty to take out everything above the cushion you keep.',
        payoutRequestPlaceholder: 'Take out everything',
        planTitle: 'Firm and plan',
        rebuyLagInfo:
            'Trading days between losing an account and starting the next one.',
        retainedCushionInfo:
            'What you leave in the account at a payout, above the drawdown limit. At least {floor}, the full funded drawdown of the plan.',
        rewardToRisk: 'Reward to risk',
        riskOfAccount: 'About {percent} of the account',
        riskOnSize: 'About {amount} on ${size}K',
        riskPerTrade: 'Risk per trade (1R)',
        riskPresets: 'Common risks',
        riskUnit: 'Risk in',
        seed: 'Random number for the simulation',
        stopMissing: 'Enter a stop to use this instrument.',
        taken: 'Used',
        title: 'How you trade',
        tradesPerDay: 'Trades per day',
        trials: 'Simulations',
        winrate: 'Win rate',
    },
    inputsSummary: {
        done: 'Done',
        edit: 'Change inputs',
        editDescription:
            'All tools except the payout planner and Position size use these inputs. Changes apply right away.',
        field: {
            firm: 'Firm',
            'funded-horizon': 'Funded days',
            'opt-ins': 'Extra options',
            plan: 'Plan',
            'rebuy-lag': 'Days until rebuy',
            'reward-to-risk': 'Reward to risk',
            risk: 'Risk',
            'rung-sizing': 'When a risk is too large',
            'trades-per-day': 'Trades per day',
            winrate: 'Win rate',
        },
        invalid:
            'A marked field does not count yet: the results keep its last valid value.',
        riskDollars: '{amount} per trade',
        riskPercent: '{percent} of the account ({amount}) per trade',
        title: 'Inputs',
    },
    objective: {
        aims: 'The star aims for “{effective}”.',
        automatic:
            'Chosen automatically: your bankroll of {available} is below your {threshold}.',
        bankrollFailed:
            'Your bankroll could not be loaded, so this goal was not chosen for you.',
        evalLadder: 'In the eval you follow the ladder of {owner}; {funded}.',
        evalMaxRisk:
            'In the eval you risk the most allowed by {owner} and stop for the day at a profit of {multiple}× that risk; {funded}.',
        fundedRisk: 'funded you risk {amount} per trade',
        hint: {
            compare: {
                'cycle-cash':
                    'Plans that earn the most from eval to funded come first.',
                'monthly-net': 'Plans that earn the most per month come first.',
                'ruin-first':
                    'Plans with the smallest chance of a loss come first.',
            },
            'documented-rules': {
                'cycle-cash':
                    'The star marks the risk that earns the most from eval to funded.',
                'monthly-net':
                    'The star marks the risk that earns the most per month.',
                'ruin-first':
                    'The star marks the risk that earns the most per month.',
            },
        },
        rulebookFailed:
            'Your rulebook could not be loaded, so this goal was not chosen for you.',
        select: 'Goal',
        stillAims:
            'This goal only sorts plans; the star aims for “{effective}”.',
        threshold: 'limit for this goal',
        thresholdAmount: 'limit of {amount}',
    },
    screenHour: {
        accountsHint: 'Enter a whole number of at least 1.',
        accountsPerSession: 'Accounts at the same time',
        all: 'All',
        example: 'For example {value}',
        hint: 'Fill in both to see what each plan earns per hour at the screen. Then you can show only the best ones.',
        hoursHint: 'Enter a number above 0.',
        hoursPerDay: 'Hours at the screen per day',
        more: 'More choices',
        showTop: 'Rows to show',
        top: 'First {count}',
    },
} as const;
