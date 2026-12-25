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
        advanced: 'Advanced settings',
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
        coupon: 'Coupon',
        dayStopHint: 'When you stop trading for the day.',
        dayStopRule: 'Stop for the day',
        earlyWithdrawal: 'One-time early withdrawal',
        earlyWithdrawalInfo:
            'Take out up to {share} of the profit (at least {minimum}) once, before you have built the required buffer. It counts as your first payout and leaves little cushion.',
        fundedHorizonInfo: 'How many trading days after passing are simulated.',
        fundedResetNote: '{terms} The reset discount applies.',
        idleDay: 'Chance of a day without a trade',
        idleDayInfo:
            'Only matters for plans that close an account when you do not trade.',
        liveTransferHazard: 'Chance to go live after a payout',
        liveTransferHazardInfo:
            'How often you expect the firm to move an account to live after a payout. This is your own guess, not a rule of the firm, and only Strategy lab uses it.',
        maxAttempts: 'Attempts at most',
        maxEvalDays: 'Eval days at most',
        notTaken: 'Not used',
        payoutRequestHint:
            'Leave empty to take out everything above the cushion you keep.',
        payoutRequestPlaceholder: 'Take out everything',
        rebuyLagInfo:
            'Trading days between losing an account and starting the next one.',
        reset: 'Reset',
        retainedCushionInfo:
            'What you leave in the account at a payout, above the drawdown limit. At least {floor}, the full funded drawdown of the plan.',
        rewardToRisk: 'Reward to risk',
        rewardToRiskValue: '{ratio}:1',
        riskOfAccount: 'About {percent} of the account',
        riskOnSize: 'About {amount} on ${size}K',
        riskPerTrade: 'Risk per trade (1R)',
        riskPresets: 'Common risks',
        riskUnit: 'Risk in',
        seed: 'Random number for the simulation',
        taken: 'Used',
        title: 'How you trade',
        tradesPerDay: 'Trades per day',
        trials: 'Simulations',
        winrate: 'Win rate',
    },
    inputsSummary: {
        edit: 'Change inputs',
        editDescription:
            'Every tool uses these inputs. Changes apply right away.',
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
        noOptIns: 'None',
        riskDollars: '{amount} per trade',
        riskPercent: '{percent} of the account ({amount}) per trade',
        title: 'Inputs',
    },
    objective: {
        automatic:
            'Chosen automatically: your bankroll of {available} is below your {threshold}, {scope}.',
        bankrollFailed:
            'Your bankroll could not be loaded, so this goal was not chosen for you.',
        engineOptimum:
            'The star marks the best risk in this simulation. It does not look at your own rules.',
        evalLadder:
            'Your rules: in the eval you follow the ladder of {owner}; {funded}.',
        evalMaxRisk:
            'Your rules: in the eval you risk the most allowed by {owner} and stop for the day at a profit of {multiple}× that risk; {funded}.',
        fundedRisk: 'funded you risk {amount} per trade',
        ruinFirstNote:
            '“Survive first” only sorts the plans to buy. The risk per trade still aims for net per month.',
        rulebookFailed:
            'Your rulebook could not be loaded, so this goal was not chosen for you.',
        scopePlan:
            'so {objective} sorts the plans to buy; the risk on this page still aims for {effective}',
        scopeRank: 'so this page is sorted by {objective}',
        select: 'Goal',
        threshold: 'limit for this goal',
        thresholdAmount: 'limit of {amount}',
    },
    screenHour: {
        accountsHint: 'A whole number of at least 1.',
        accountsPerSession: 'Accounts at the same time',
        all: 'All',
        hoursHint: 'A number above 0.',
        hoursPerDay: 'Hours per day',
        off: 'Off',
        showTop: 'Show',
        top: 'First {count}',
        topDisabled: 'Enter the hours per day and the accounts first.',
    },
} as const;
