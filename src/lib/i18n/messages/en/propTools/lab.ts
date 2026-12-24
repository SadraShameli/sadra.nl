export const propToolsLabMessages = {
    copyGroup: {
        confirmedTrigger: '{note} Confirmed trigger: {triggers}.',
        triggerNotPriced:
            "This group simulation does not price the firm's confirmed cumulative payout trigger: every account keeps collecting payouts past it, so the payout figures are optimistic once the trigger would have sent an account live.",
        triggerSource: '{amount} (source: {url}, fetched {date})',
    },
    lab: {
        actualTradesPerDay: 'Actual trades per day',
        add: 'Add scenario',
        addSubmit: 'Add',
        chartDescription: '{accounts} accts • {mode} • {dayStop}',
        column: {
            accounts: 'Accts',
            allPass: 'P(all)',
            allSurvive: 'P(all survive)',
            atLeastHalfPass: 'P(≥½)',
            atLeastHalfSurvive: 'P(≥½ survive)',
            atLeastOnePass: 'P(≥1)',
            atLeastOneSurvive: 'P(≥1 survive)',
            dayStop: 'Day-stop',
            expectedMonthly: 'E[$/mo]',
            expectedMonthlyNoTransfer: 'E[$/mo] no transfer',
            expectedPass: 'E[#pass]',
            groups: 'Groups',
            mcEvalPass: 'MC eval pass',
            mcSurvive: 'MC survive',
            mode: 'Mode',
            risk: 'Risk $',
            rr: 'RR',
            sentLive: 'Sent live',
            stopPoints: 'Stop pts',
            theo: 'Theo',
            tradesPerDay: 'Tr/day',
            winRate: 'WR %',
        },
        correlation: {
            copy: 'Copy-trade',
            grouped: 'Group-split',
            independent: 'Independent',
        },
        defaultName: {
            copyOf: '{label} copy',
            frequencyScale: 'Frequency-scale',
            groupSplit: 'Group-split',
            new: 'New scenario',
            riskScale: 'Risk-scale',
        },
        edit: 'Edit scenario',
        expectedMaxLossStreak: 'Expected max loss streak',
        field: {
            accounts: 'Accounts',
            dayStop: 'Day stop rule',
            groups: 'Groups',
            instrument: 'Instrument',
            label: 'Scenario name',
            mode: 'Mode',
            rewardToRisk: 'Reward to risk',
            riskPerTrade: 'Risk per trade ($)',
            stopPoints: 'Stop (points)',
            tradesPerDay: 'Trades per day',
            winRate: 'Win rate (%)',
        },
        hazardInfo:
            "E[$/mo] includes it and ends each paid account's simulated payouts at a transfer, while E[$/mo] no transfer is the same scenario with the hazard at 0. A transferred account keeps its slot to the end of the funded horizon. Copy-traded accounts are sent live together. {concludingPayout}",
        hazardNote:
            'Live-transfer hazard of {percent} per paid payout (your assumption, not a firm rule).',
        hazardTitle: 'Live-transfer hazard',
        info: {
            copy: '<strong>Copy-trade</strong>: all accounts share the same outcome, a bimodal distribution.',
            grouped:
                '<strong>Group-split</strong>: accounts split into independent groups. Different time windows are modelled identically to independent groups here.',
            independent:
                '<strong>Independent</strong>: every account trades fully independently.',
            intro: 'Compare execution strategies across multiple accounts. Each row is a scenario with its own risk sizing, win rate, frequency, and account correlation:',
            theory: 'Theo is the exact pass probability of a simple random walk with a fixed drawdown floor: each trade wins RR times the risk or loses the risk until the balance reaches the profit target or falls to the starting balance minus the drawdown. It is a {approximation}. When the walk cannot be solved, the cell shows a dash with an info button that says why. In the simulation, day-stop modifies the per-day trade loop (stop after first win, after K losses, or after a $ target). MC eval pass, P(≥k) and E[#pass] count accounts that passed the evaluation; MC survive counts accounts that also never busted the funded account. The verdict only recommends a scenario where at least half the accounts survive funded in 50% of runs.',
        },
        lifetimeCapPooled:
            "{plan}'s {cap} lifetime cap is per user; this projection pools it across your accounts, so combined payouts here never exceed {cap}.",
        noChart: 'No chart',
        noGroups: 'Groups apply to group-split scenarios only.',
        noStop: 'This scenario sets no stop distance.',
        notSimulated:
            'This scenario was not simulated; the notice above the table says why.',
        remove: 'Remove',
        removeDescription: 'The scenario and its results leave the lab.',
        removeTitle: 'Remove “{label}”?',
        reset: 'Reset',
        save: 'Save',
        title: 'Scenarios',
        verdict:
            'Verdict: <strong>{label}</strong> wins on expected monthly net ({amount}).',
        verdictPass: 'P(≥{half} of {accounts} survive funded) = {percent}.',
        verdictWarning:
            'Warning: P(≥½ survive funded) only {percent}, so no scenario clears the 50% funded-survival bar.',
    },
    ladderLab: {
        aliasingDetail:
            'They are de-duplicated, so the grid stays honest, but the extra range mostly adds compute rather than distinct strategies.',
        aliasingTitle:
            'A max rung above {limit} is past the point where ladders start aliasing to the same effective strategy on this {cushion} cushion.',
        apply: 'Apply',
        applyInfo:
            'Apply also sets the unaffordable rung choice for every trade in the simulation, eval and funded, not only for this ladder.',
        applyInfoTitle: 'What Apply sets',
        cancel: 'Cancel',
        cancelled: 'Search cancelled',
        cancelledByNavigation: 'Search cancelled by navigation',
        cancelledNotice:
            '{cancelled} after {completed} of {total} ladders. Run the search again to score the full grid.',
        clear: 'Clear',
        column: {
            contracts: 'Contracts at stop',
            cost: '$ / funded',
            days: 'Days to funded',
            ladder: 'Ladder',
            minStop: 'Min stop',
            sum: 'Sum',
        },
        contractsNote:
            'Contracts are display only: whole contracts at your stop, rounded down.',
        contractsPlaced: '{contracts} contracts, {risks} placed',
        elapsed: '{completed}/{total} · {seconds}s elapsed',
        elapsedWithRemaining:
            '{completed}/{total} · {seconds}s elapsed · ~{remaining}s left',
        emptyDescription:
            'Set the grid above and run a search to score every ladder on days to funded, cost per funded account and pass rate.',
        emptyTitle: 'No search run yet',
        field: {
            lo: 'Min rung',
            max: 'Max rung',
            sims: 'Sims per ladder',
            slots: 'Rungs',
            step: 'Step',
        },
        frontier: 'Efficient frontier',
        ignored: {
            idleDays: 'the idle-day probability of {percent}',
            maxAttempts: 'the max reset attempts of {attempts}',
            reason: 'it {reason}',
            rebuyLag:
                'the rebuy lag of {lag, plural, one {{days} day} other {{days} days}}',
        },
        ignoredNote:
            'Ladder Lab ignores {settings}: {reasons}. The main simulation still applies {count, plural, one {it} other {them}}.',
        info: 'Searches every within-day risk ladder on a grid and scores each one on three separate axes: expected days to funded, cost per funded account, and eval pass rate. They have different winners, so all three are shown rather than blended into one score. Ladders that clamp to the same effective strategy are de-duplicated. Each rung follows the unaffordable rung choice:',
        inputsChanged:
            'Inputs changed since this run, so Apply is off. Run the search again to score ladders on the current inputs.',
        limitApplied:
            'Each rung is capped at the eval contract limit for {symbol} with a {stop} pt stop, as in the simulation.',
        limitNotApplied:
            'Contract limits are not applied: set an instrument and a stop in the trading inputs to cap each rung at the eval contract limit.',
        noInstrument: 'Not set',
        points: '{points} pt',
        progress: 'Ladder search progress',
        ranked: 'Ranked ladders ({count})',
        run: 'Run search',
        rungOutcome: '{label}: {outcome}',
        scored: 'Scored {scored} distinct ladders from a {grid}-ladder grid ({aliases} aliases removed) in {seconds} s.',
        standardErrors: 'Standard errors',
        standardErrorsInfo:
            'The ± figures are one standard error of Monte Carlo noise; rows within about 2 SE of each other are statistically tied, so raise the sims per ladder to separate them.',
        star: {
            cost: 'The star marks the cheapest ladder per funded account, an eval-stage proxy for cycle cash.',
            speed: 'The star marks the fastest ladder to funded, an eval-stage proxy for monthly net.',
        },
        title: 'Ladder grid',
        unscorableAll:
            'All {scored} ladders passed the eval in under {floor} of trials, below the eval pass floor the search needs to rank a ladder, so there is nothing to rank. Check the win rate, the R:R, the stop and the rung range.',
        unscorableSome:
            '{unscorable} of {scored} ladders passed the eval in under {floor} of trials and are left out of every ranking.',
    },
} as const;
