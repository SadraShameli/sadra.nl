export const propToolsLabMessages = {
    copyGroup: {
        confirmedTrigger:
            '{note} The firm moves accounts to live at: {triggers}.',
        triggerNotPriced:
            'The firm moves an account to live after a total amount of payouts. The simulation goes on after that point, so its payouts are too high there.',
        triggerSource: '{amount} ({url}, {date})',
    },
    lab: {
        add: 'Add scenario',
        addSubmit: 'Add scenario',
        column: {
            accounts: 'Accounts',
            allPass: 'All pass the eval',
            allSurvive: 'All stay funded',
            anyLost: 'At least one lost',
            atLeastHalfPass: 'At least half pass the eval',
            atLeastHalfSurvive: 'At least half stay funded',
            atLeastOnePass: 'At least one passes the eval',
            atLeastOneSurvive: 'At least one stays funded',
            dayStop: 'Stop for the day',
            expectedMonthly: 'Expected per month',
            expectedMonthlyNoTransfer: 'Expected per month, never live',
            expectedPass: 'Accounts that pass the eval',
            groups: 'Groups',
            maxLossStreak: 'Most losses in a row',
            mcEvalPass: 'Chance to pass the eval',
            mcSurvive: 'Chance to stay funded',
            mode: 'How accounts trade',
            risk: 'Risk per trade',
            rr: 'Reward to risk',
            sentLive: 'Go live',
            simulatedTrades: 'Trades per day, simulated',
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
        info: 'Compares ways to trade several accounts. “Chance in theory” (under Columns) is a {approximation}.',
        lifetimeCapPooled:
            '{plan} pays out at most {cap} to you in total, over all your accounts.',
        modeHint: {
            copy: 'All accounts take the same trades and win or lose together.',
            grouped: 'Copied within a group; the groups trade separately.',
            independent: 'Every account takes its own trades.',
        },
        noGroups: 'Only for accounts in groups.',
        noStop: 'This scenario sets no stop distance.',
        notSimulated: 'Not calculated. The message above the table says why.',
        oneOutcome:
            'These accounts pass or lose the eval together, so it is the same as the chance for one account.',
        remove: 'Remove',
        removeDescription: 'The scenario and its results are removed.',
        removeTitle: 'Remove “{label}”?',
        reset: 'Reset',
        save: 'Save',
        settings: {
            accounts: '{count, plural, one {# account} other {# accounts}}',
            risk: '{amount} risk',
            trades: '{count, plural, one {# trade} other {# trades}} a day',
        },
        title: 'Scenarios',
        verdict:
            '<strong>{label}</strong> {kind, select, loses {loses the least} other {earns the most}}{scope, select, funded { of the scenarios that usually keep half of your accounts funded} other {}}: {amount} per month.',
        verdictPass:
            'In {percent} of the simulations at least half of your accounts pass the eval and stay funded.',
        verdictWarning:
            'In {percent} of the simulations fewer than half of your accounts pass the eval and stay funded.',
    },
    ladderLab: {
        aliasing:
            'Above {limit} many ladders work out the same, because {cushion} is all you may lose. Lower the highest risk to calculate faster.',
        andMore: 'and {count, number} more',
        apply: 'Use this ladder',
        applyInfo:
            'Your choice for a risk that is too large then also counts for funded trades.',
        cancel: 'Cancel',
        cancelled: 'Stopped',
        cancelledByNavigation: 'Stopped because you left the page',
        cancelledNotice:
            '{cancelled} after {completed} of {total} ladders. Calculate again to see the results.',
        cheapest: 'Cheapest',
        clear: 'Stop using',
        column: {
            contracts: 'Contracts',
            cost: 'Cost per funded account',
            days: 'Days until funded',
            ladder: 'Ladder',
            minStop: 'Smallest stop',
            sum: 'Total',
            use: 'Choice',
        },
        contractsPlaced: '{contracts} contracts, {risks} at risk',
        elapsed: '{completed} of {total} ladders calculated',
        elapsedWithRemaining:
            '{completed} of {total} ladders calculated · about {remaining} s left',
        empty: 'No result yet.',
        fastest: 'Fastest',
        field: {
            lo: 'Lowest risk ($)',
            max: 'Highest risk ($)',
            rungSizing: 'If a risk is too large',
            sims: 'Simulations per ladder',
            slots: 'Trades in the ladder',
            step: 'Step between risks ($)',
        },
        fieldError: {
            amount: 'Enter a whole amount above $0.',
            belowLowest: 'Enter {lowest} or more, the lowest risk.',
            tooMany: 'That makes more than {max} ladders. Enter fewer trades.',
        },
        frontier: 'Speed against cost',
        frontierNote:
            'Only the ladders that no other ladder beats on both speed and cost.',
        ignored: {
            idleDays: 'the {percent} chance of a day without a trade',
            maxAttempts: 'the maximum of {attempts} attempts',
            reason: 'it {reason}',
            rebuyLag:
                'the {lag, plural, one {{days} day} other {{days} days}} until a rebuy',
        },
        ignoredNote:
            'Not used here: {settings}. {reasons}. The other pages do use this.',
        info: 'A ladder is a fixed row of risks for one day, such as $200, $300, $450. This page tries many ladders and shows how fast, how cheap and how often each one passes.',
        inputsChanged:
            'Your inputs changed. Calculate again before you use a ladder.',
        instrumentInfo:
            'Only shows how many whole contracts each risk pays for at your stop, rounded down. It does not change the result.',
        limitApplied:
            'Each risk stays within the contract limit for {symbol} with a stop of {stop} points.',
        limitNeedsStop:
            'The contract limit is not used: the stop is missing. Set one under “Change inputs”.',
        limitNotApplied:
            'The contract limit is not used: that needs an instrument and a stop under “Change inputs”. The choice above only shows contracts.',
        noInstrument: 'Not set',
        noLadders: 'No ladders match your search.',
        points: '{points} points',
        progress: 'Progress',
        ranked: 'Best ladders',
        rankedNote:
            'The best on speed, cost and chance to pass the eval. Ladders with the same result share a row.',
        run: 'Calculate ladders',
        rungOutcome: '{label}: {outcome}',
        sameResult:
            '{count, plural, one {# other, same result} other {# others, same result}}',
        sameResultTitle: 'Same result',
        scored: '{scored} ladders calculated in {seconds} s.',
        searchLadders: 'Search ladders',
        showResults: 'Show the results',
        standardErrorsInfo:
            '± is the margin of the simulation. The real figure is probably within this margin. Two ladders closer together than that are equally good.',
        title: 'Compare ladders',
        unscorableAll:
            '{scored, plural, one {The only ladder passes} other {All # ladders pass}} the eval in fewer than {floor} of the simulations. Check your win rate, reward to risk, stop and risks.',
        unscorableSome:
            '{unscorable, plural, one {# of {scored} ladders passes the eval in fewer than {floor} of the simulations and is left out.} other {# of {scored} ladders pass the eval in fewer than {floor} of the simulations and are left out.}}',
    },
} as const;
