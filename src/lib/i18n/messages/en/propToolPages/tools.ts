export const toolBlurbMessages = {
    analysis:
        'Strategy edge with Kelly sizing, tail risk, drawdown duration, loss-streak resilience and a stress test of the plan rules.',
    bankroll:
        'How likely a batch ends net negative or runs dry, the budget your loss-risk threshold needs, and a reinvesting projection.',
    'cash-flow':
        'Cash flow over time: eval buys and retries, funded payouts and re-buys, with the P10 to P90 spread of cumulative net.',
    compare:
        'Every plan of the selected firm and every firm at your account size, simulated on your inputs and ranked by expected monthly net.',
    'funded-optimizer':
        'Ranks funded-stage candidates under your retained cushion and payout request, in the same order as the command-line optimizer.',
    'ladder-lab':
        'Searches within-day risk ladders on a grid and scores each on days to funded, cost per funded account and pass rate.',
    live: 'Simulates the live stage for plans with a modeled live account, and says so where the model is only a firm-level approximation.',
    'payout-planner':
        'From a balance, peak and past payouts: readiness, the blocking gate, the rule-capped withdrawable and the net after the split.',
    planner:
        'A basket of accounts across any mix of firms and plans, with combined monthly income, total eval spend and portfolio ROI.',
    'position-size':
        'Contracts for a dollar risk at a stop, the leftover dollars, the stop that lands the risk exactly and the plan contract cap.',
    rules: 'Browse the modeled rules of every plan: drawdown, daily loss limit, consistency, payout structure and fees.',
    simulator:
        'Monte Carlo of a firm and plan against its real drawdown, daily-loss and consistency rules: pass odds, costs, payouts and charts.',
    sizing: 'Risk-per-trade sweep from 0.25% to 5% and a winrate by reward-to-risk heatmap of pass odds, funded survival and monthly net.',
    'strategy-lab':
        'Compares copy-traded, grouped and independent multi-account strategies side by side on the current plan.',
} as const;

export const hubMessages = {
    accounts: {
        activeAccounts: 'Active accounts',
        alertFailure: 'The alert count could not be checked: {reason}',
        alerts: 'Alerts',
        failure: 'Your account totals could not be loaded: {reason}',
        net: 'Net',
        open: 'Open your accounts',
        payoutsReceived: 'Payouts received',
        sessionFailure:
            'Could not check whether you are signed in, so your account totals are not shown.',
        signIn: 'Sign in',
        signInLead:
            'Sign in to track your prop accounts: spend, payouts received and net, balances, alerts and sizing advice per account.',
        spend: 'Spend',
        title: 'My accounts',
    },
    lead: "Pick a tool. The simulations run a Monte Carlo against each firm's real drawdown, daily-loss, and consistency rules. Your inputs carry over between tools; pinned scenarios and lab results reset when you leave the tools and come back here.",
    recent: {
        empty: 'No tools opened yet',
        title: 'Recently used',
    },
    title: 'Futures prop firms',
} as const;

export const metadataMessages = {
    hubDescription:
        'Interactive Monte Carlo tools for {count} futures prop firms ({names}): pass probability, days to pass, total cost, payouts and expected monthly net.',
    hubTitle: 'Prop Firm Calculator',
    toolDescription: '{blurb} Covers {count} futures prop firms.',
    toolTitle: '{tool} · {hub}',
} as const;

export const sectionMessages = {
    analysis: {
        drawdown: 'Drawdown duration and recovery',
        resilience: 'Streak and drawdown resilience',
        ruleStressTest: 'Rule stress test',
        strategy: 'Strategy analysis',
        tailRisk: 'Tail risk',
    },
    cashFlow: { projection: 'Projection' },
    compare: {
        copySplit: 'Split vs concentrate',
        firms: 'Firm comparison',
        plans: 'Plan comparison',
        plansWithin: 'Plans within {firm}',
        toolbar: 'Comparison ranking and filters',
    },
    ladderLab: { search: 'Ladder search' },
    planner: { portfolio: 'Planner' },
    simulator: {
        charts: 'Charts',
        daysToPass: 'Days to pass distribution',
        finalBalance: 'Final balance distribution',
        inputsAndResults: 'Inputs and results',
        noPasses: 'No passes to chart',
        saveAsAccount: 'Save as account',
        startingBalance: 'Starting balance',
        value: 'Value',
    },
    sizing: {
        optimalRisk: 'Optimal risk',
        sensitivity: 'Sensitivity',
        takeProfitWhatIf: 'Take-profit what-if',
    },
    strategyLab: { comparison: 'Strategy comparison' },
} as const;
