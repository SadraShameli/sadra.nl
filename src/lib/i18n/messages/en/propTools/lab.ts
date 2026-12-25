export const propToolsLabMessages = {
    copyGroup: {
        confirmedTrigger:
            '{note} The firm moves accounts to live at: {triggers}.',
        triggerNotPriced:
            'The firm moves an account to live after a total amount of payouts. The simulation goes on after that point, so its payouts are too high there.',
        triggerSource: '{amount} ({url}, {date})',
    },
    lab: {
        actualTradesPerDay: 'Trades per day in the simulation',
        add: 'Add scenario',
        addSubmit: 'Add scenario',
        chartDescription:
            '{accounts, select, 1 {1 account} other {{accounts} accounts}} · {mode} · {dayStop}',
        column: {
            accounts: 'Accounts',
            allPass: 'All pass',
            allSurvive: 'All stay funded',
            atLeastHalfPass: 'At least half pass',
            atLeastHalfSurvive: 'At least half stay funded',
            atLeastOnePass: 'At least one passes',
            atLeastOneSurvive: 'At least one stays funded',
            dayStop: 'Stop for the day',
            expectedMonthly: 'Expected per month',
            expectedMonthlyNoTransfer: 'Expected per month, never live',
            expectedPass: 'Accounts that pass',
            groups: 'Groups',
            mcEvalPass: 'Chance to pass',
            mcSurvive: 'Chance to stay funded',
            mode: 'How accounts trade',
            risk: 'Risk ($)',
            rr: 'Reward to risk',
            sentLive: 'Go live',
            stopPoints: 'Stop (points)',
            theo: 'Chance in theory',
            tradesPerDay: 'Trades per day',
            winRate: 'Win rate',
        },
        correlation: {
            copy: 'Copied',
            grouped: 'In groups',
            independent: 'Separate',
        },
        defaultName: {
            copyOf: '{label} (copy)',
            frequencyScale: 'More trades',
            groupSplit: 'In groups',
            new: 'My scenario',
            riskScale: 'More risk',
        },
        edit: 'Edit scenario',
        expectedMaxLossStreak: 'Most losses in a row',
        field: {
            accounts: 'Accounts',
            dayStop: 'Stop for the day',
            groups: 'Groups',
            instrument: 'Instrument',
            label: 'Scenario name',
            mode: 'How accounts trade',
            rewardToRisk: 'Reward to risk',
            riskPerTrade: 'Risk per trade ($)',
            stopPoints: 'Stop (points)',
            tradesPerDay: 'Trades per day',
            winRate: 'Win rate (%)',
        },
        hazardInfo:
            '“Expected per month” counts the chance that an account goes live and stops paying here. “Never live” leaves it out. {concludingPayout}',
        hazardNote:
            'Chance to go live after a payout: {percent} (your own guess).',
        hazardTitle: 'Chance to go live',
        info: {
            copy: '<strong>Copied</strong>: all accounts take the same trades and win or lose together.',
            grouped:
                '<strong>In groups</strong>: accounts are copied within a group, and the groups are separate.',
            independent:
                '<strong>Separate</strong>: every account takes its own trades.',
            intro: 'Compare ways to trade several accounts.',
            theory: '“Chance in theory” is a {approximation}.',
        },
        lifetimeCapPooled:
            '{plan} pays out at most {cap} to you in total, over all your accounts.',
        noChart: 'No chart',
        noGroups: 'Only for accounts in groups.',
        noStop: 'This scenario sets no stop distance.',
        notSimulated: 'Not calculated. The message above the table says why.',
        remove: 'Remove',
        removeDescription: 'The scenario and its results are removed.',
        removeTitle: 'Remove “{label}”?',
        reset: 'Reset',
        save: 'Save',
        title: 'Scenarios',
        verdict:
            '<strong>{label}</strong> {kind, select, loses {loses the least} other {earns the most}}{scope, select, funded { of the scenarios that usually keep half of your accounts funded} other {}}: {amount} per month.',
        verdictPass:
            'In {percent} of the simulations at least half of your accounts pass and stay funded.',
        verdictWarning:
            'In {percent} of the simulations fewer than half of your accounts pass and stay funded.',
    },
    ladderLab: {
        aliasingDetail:
            'You can lower the highest risk to make the search faster.',
        aliasingTitle:
            'Above {limit} many ladders work out the same with a cushion of {cushion}.',
        apply: 'Use',
        applyInfo:
            'Your choice for a risk that is too large then also counts for funded trades.',
        applyInfoTitle: 'What this changes',
        cancel: 'Cancel',
        cancelled: 'Search stopped',
        cancelledByNavigation: 'Search stopped because you left the page',
        cancelledNotice:
            '{cancelled} after {completed} of {total} ladders. Run the search again to see them all.',
        clear: 'Clear',
        column: {
            contracts: 'Contracts',
            cost: 'Cost per funded account',
            days: 'Days to funded',
            ladder: 'Ladder',
            minStop: 'Smallest stop',
            sum: 'Total',
        },
        contractsNote: 'Whole contracts at your stop, rounded down.',
        contractsPlaced: '{contracts} contracts, {risks} at risk',
        elapsed: '{completed} of {total} · {seconds} s',
        elapsedWithRemaining:
            '{completed} of {total} · {seconds} s · about {remaining} s left',
        emptyDescription:
            'Run a search to compare ladders on speed, cost and chance to pass.',
        emptyTitle: 'No search yet',
        field: {
            lo: 'Lowest risk ($)',
            max: 'Highest risk ($)',
            sims: 'Simulations per ladder',
            slots: 'Trades in the ladder',
            step: 'Difference between risks ($)',
        },
        frontier: 'Best ladders',
        ignored: {
            idleDays: 'the {percent} chance of a day without a trade',
            maxAttempts: 'the maximum of {attempts} attempts',
            reason: 'it {reason}',
            rebuyLag:
                'the {lag, plural, one {{days} day} other {{days} days}} until a rebuy',
        },
        ignoredNote:
            'Not used here: {settings}. {reasons}. The other pages do use this.',
        info: 'A ladder is a fixed row of risks for one day, such as $200, $300, $450. This page tries many ladders and shows how fast, how cheap and how often each one passes. When the next risk is too large:',
        inputsChanged:
            'Your inputs changed. Run the search again before you use a ladder.',
        limitApplied:
            'Each risk stays within the contract limit for {symbol} with a stop of {stop} points.',
        limitNotApplied:
            'The contract limit is not used. For that, set an instrument and a stop under “Change inputs”. The instrument here only shows how many contracts each risk needs.',
        noInstrument: 'Not set',
        points: '{points} points',
        progress: 'Search progress',
        ranked: 'Ladders ({count})',
        run: 'Run search',
        rungOutcome: '{label}: {outcome}',
        scored: 'Compared {scored} ladders out of {grid} in {seconds} s; {aliases} were the same as another one.',
        standardErrors: 'What ± means',
        standardErrorsInfo:
            'The real figure is probably within this margin. Two ladders closer together than that are equally good.',
        star: {
            cost: 'The star marks the cheapest ladder per funded account.',
            speed: 'The star marks the fastest ladder to a funded account.',
        },
        title: 'Search ladders',
        unscorableAll:
            'All {scored} ladders pass the eval in fewer than {floor} of the simulations. Check your win rate, reward to risk, stop and risks.',
        unscorableSome:
            '{unscorable} of {scored} ladders pass the eval in fewer than {floor} of the simulations and are left out.',
    },
} as const;
