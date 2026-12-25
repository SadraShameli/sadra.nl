export const toolBlurbMessages = {
    analysis: 'How good your strategy is, and what happens when it goes wrong.',
    bankroll: 'How much money you need and how likely you lose it.',
    'cash-flow': 'What you spend and receive month by month.',
    compare: 'Your inputs on every plan and at every firm.',
    'funded-optimizer': 'The best way to trade a funded account.',
    'ladder-lab':
        'Which fixed row of risks per day passes the eval fastest or cheapest.',
    live: 'What to expect once an account goes live.',
    'payout-planner': 'Whether you can ask for a payout, and how much.',
    planner: 'What accounts at several firms cost and earn together.',
    'position-size': 'How many contracts fit your risk and your stop.',
    rules: 'The rules of every plan in one place.',
    simulator:
        'Plays a plan thousands of times with your figures: chance to pass, costs and payouts.',
    sizing: 'Which risk per trade works best for you.',
    'strategy-lab': 'Trade several accounts copied, in groups or separately.',
} as const;

export const hubMessages = {
    accounts: {
        activeAccounts: 'Active accounts',
        alertFailure: 'The alerts could not be checked: {reason}',
        alerts: 'Alerts',
        failure: 'Your account totals could not be loaded: {reason}',
        net: 'Net',
        open: 'Open your accounts',
        payoutsReceived: 'Payouts received',
        sessionFailure:
            'Could not check whether you are logged in, so your accounts are not shown.',
        signIn: 'Log in',
        signInLead: 'Log in to keep track of your accounts, payouts and costs.',
        spend: 'Spend',
        title: 'My accounts',
    },
    lead: 'Work out a challenge with the real rules of each firm.',
    recent: {
        empty: 'No tools opened yet',
        title: 'Recently used',
    },
    title: 'Prop calculator',
} as const;

export const metadataMessages = {
    hubDescription:
        'Chance to pass, days, costs and payouts for {count} futures prop firms: {names}.',
    hubTitle: 'Prop calculator',
    toolDescription: '{blurb} For {count} futures prop firms.',
    toolTitle: '{tool} · {hub}',
} as const;

export const sectionMessages = {
    analysis: {
        drawdown: 'How long drawdowns last',
        resilience: 'Losses in a row',
        ruleStressTest: 'When the rules get stricter',
        strategy: 'Your strategy',
        tailRisk: 'When it goes really wrong',
    },
    cashFlow: { projection: 'Net over time' },
    compare: {
        copySplit: 'One account or several',
        firms: 'Firms',
        plans: 'Plans',
        plansWithin: 'Plans within {firm}',
        toolbar: 'Sorting and filters',
    },
    ladderLab: { search: 'Search ladders' },
    planner: { portfolio: 'Your firms' },
    simulator: {
        charts: 'Charts',
        daysToPass: 'Days to pass',
        finalBalance: 'Balance at the end',
        inputsAndResults: 'Results',
        noPasses: 'No simulation passed',
        saveAsAccount: 'Add as account',
        startingBalance: 'Starting balance',
        value: 'Value',
    },
    sizing: {
        optimalRisk: 'Best risk per trade',
        sensitivity: 'Win rate and reward to risk',
        takeProfitWhatIf: 'Another take profit',
    },
    strategyLab: { comparison: 'Scenarios' },
} as const;
