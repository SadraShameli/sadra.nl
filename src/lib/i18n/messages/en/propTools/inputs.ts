export const propToolsInputsMessages = {
    appliedLadder: {
        clear: 'Clear',
        clearLabel: 'Clear the applied eval ladder',
        lead: {
            applied: 'Eval ladder applied from the ladder lab:',
            notUsedHere:
                'Eval ladder applied from the ladder lab, but these results do not use it:',
        },
        summary: '{rungs} per trade, {stop}',
        summaryWithLossCap:
            '{rungs} per trade, {stop}, at most {losses} losses a day',
    },
    inputs: {
        advanced: 'Advanced settings',
        commission: 'Commission ($)',
        commissionInfo:
            'Round-trip commission in dollars, charged on every trade.',
        compoundingStart: 'Compounding start ($)',
        compoundingStartInvalid: 'Enter an amount above 0, such as 2500.50',
        compoundingStartPlaceholder: 'optional, Enter to apply',
        contractCapped:
            'Capped to {amount}/trade in eval - {limit} {size, select, micro {micro} other {mini}} contract limit at a {stop}pt stop',
        contractFits: 'Fits within the eval contract limit at a {stop}pt stop',
        copyAccounts: 'Copy-traded accounts',
        copyAccountsMax: 'max {max} for {firm}',
        coupon: 'Coupon',
        dayStopHint:
            'Cap intraday trading: stop after first win, K losses, or a $ target.',
        dayStopRule: 'Day-stop rule',
        earlyWithdrawal: 'One-time early withdrawal',
        earlyWithdrawalInfo:
            'Once, after the payout day gate and before the buffer clears, withdraw up to {share} of the profit (at least {minimum}) while the rest stays. Counted as the first payout, so the MLL moves to start + $100 and locks, which leaves a thin cushion. Off by default.',
        fundedHorizonInfo:
            'Funded trading days simulated after a pass. Funded survival, payouts and the horizon credit in monthly net are measured over this window.',
        fundedResetNote: '{terms} The reset discount applies. Off by default.',
        idleDay: 'Idle-day probability',
        idleDayInfo:
            'Chance any given day has zero trades. Only matters for plans with a modeled inactivity-closure rule (e.g. MFFU Rapid EOD).',
        liveTransferHazard: 'Live-transfer hazard per paid payout',
        liveTransferHazardInfo:
            'The chance, after each paid payout, that the firm sends the account live, which ends its simulated payouts. It is your assumption, not a firm rule. 0 leaves transfers unpriced, as before. Only the strategy lab uses it; the results, sizing, compare and the other tools stay unpriced. In the lab, a scenario with an instrument and stop points on a plan with a verified live plan continues the account through it; otherwise the rest of a transferred account is valued at $0.',
        maxAttempts: 'Max reset attempts',
        maxEvalDays: 'Max eval days',
        notTaken: 'Not taken',
        payoutRequestHint:
            'How much to withdraw per payout. Empty means withdraw everything above the retained cushion.',
        payoutRequestPlaceholder: 'Withdraw everything',
        rebuyLagInfo:
            'Trading days an account slot sits empty before each eval attempt, the first included: rebuy, credential delivery, activation review. Zero is the engine default; the account page offers the lag measured from your own replacements.',
        reset: 'Reset',
        retainedCushionInfo:
            "How far above the drawdown floor a simulated payout stops short. Floored at the plan's full funded drawdown ({floor}). No real trader drains cushion to the edge on every withdrawal, so a lower value is clamped up to this floor.",
        rewardToRisk: 'Reward : Risk (RR)',
        rewardToRiskValue: '{ratio} : 1',
        riskOfAccount: '≈ {percent} of account',
        riskOnSize: '≈ {amount} on ${size}K',
        riskPerTrade: 'Risk per trade (1R)',
        riskPresets: 'Risk percent presets',
        riskUnit: 'Risk unit',
        seed: 'Random seed',
        taken: 'Taken',
        title: 'Your trading system',
        tradesPerDay: 'Trades per day',
        trials: 'Monte Carlo trials',
        winrate: 'Winrate',
    },
    inputsSummary: {
        edit: 'Edit inputs',
        editDescription:
            'Firm, plan and trading inputs shared by every tool. Changes apply to this page as you type.',
        field: {
            firm: 'Firm',
            'funded-horizon': 'Funded horizon',
            'opt-ins': 'Opt-ins',
            plan: 'Plan',
            'rebuy-lag': 'Rebuy lag',
            'reward-to-risk': 'Reward to risk',
            risk: 'Risk',
            'rung-sizing': 'Unaffordable rung',
            'trades-per-day': 'Trades per day',
            winrate: 'Winrate',
        },
        noOptIns: 'None',
        riskDollars: '{amount} per trade',
        riskPercent: '{percent} of account ({amount}) per trade',
        title: 'Inputs',
    },
    objective: {
        automatic:
            'Chosen automatically: your available bankroll {available} is below your {threshold}, {scope}. Pick another objective here to override it.',
        bankrollFailed:
            'Your bankroll could not be loaded, so the objective was not chosen from your bankroll threshold.',
        engineOptimum:
            'The starred row is the engine optimum for this sweep, not the documented sizing: it assumes no daily profit cap in the eval and one risk per trade for both the eval and funded phases. Ruin first and cycle cash do not change documented sizing.',
        evalLadder:
            'Documented sizing: eval risk follows {owner} ladder rungs; {funded}.',
        evalMaxRisk:
            'Documented sizing: eval risk is the maximum the constraints allow in {owner}, with a daily profit cap of {multiple}x that risk; {funded}.',
        fundedRisk: 'funded risk is a fixed {amount} per trade',
        ruinFirstNote:
            "Ruin first ranks which plan to buy; risk sizing stays on monthly net, because evals risk the most the plan's limits allow",
        rulebookFailed:
            'Your rulebook could not be loaded, so the objective was not chosen from your bankroll threshold.',
        scopePlan:
            "so your bankroll selected {objective}, which ranks which plan to buy; this page's sizing stays on {effective}",
        scopeRank: 'so this page ranks by {objective}',
        select: 'Ranking objective',
        threshold: 'objective threshold',
        thresholdAmount: '{amount} objective threshold',
    },
    screenHour: {
        accountsHint: 'Whole number, at least 1',
        accountsPerSession: 'Accounts per session',
        all: 'All',
        hoursHint: 'A number of hours above 0',
        hoursPerDay: 'Hours per day',
        off: 'off',
        showTop: 'Show top',
        top: 'Top {count}',
        topDisabled: 'Set hours per day and accounts per session first',
    },
} as const;
