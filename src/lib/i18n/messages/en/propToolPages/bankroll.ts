export const numberRuleMessages = {
    any: 'Enter a number from {min} to {max}.',
    example: 'E.g. {value}',
    list: 'Enter numbers from {min} to {max}, with commas between them.',
    tooMany: 'Enter at most {max} values.',
    whole: 'Enter a whole number from {min} to {max}.',
    wholeList:
        'Enter whole numbers from {min} to {max}, with commas between them.',
} as const;

export const bankrollMessages = {
    batch: {
        compoundDistribution: 'The chance of a loss comes from the simulation.',
        empty: 'Enter a number of attempts to see the result.',
        fundedValueRatio: 'Payouts once funded, for each $1 of cost',
        fundedValueRatioInfo:
            'What a funded account pays for each $1 an attempt costs.',
        info: 'What a fixed number of attempts earns, and the chance that they lose money together.',
        lossProbability: 'Chance of a loss',
        meanNet: 'Expected net',
        title: 'A fixed number of attempts',
    },
    curve: {
        attempts: 'Attempts',
        belowAttempt: 'Too low for one attempt ({cost}).',
        budget: 'Budget',
        empty: 'Enter budgets to see what each one brings.',
        expectedNet: 'Expected net',
        expectedPayouts: 'Payouts',
        expectedSpend: 'Spend',
        info: 'How many attempts each budget buys and what they earn.',
        lossProbability: 'Chance of a loss',
        netP10: 'Bad case',
        netP90: 'Good case',
        notPriced: 'This budget was not calculated.',
        table: 'Spend and payout per budget',
        title: 'What each budget brings',
    },
    cycle: {
        description: '× {multiple} every {days} trading days',
        heading: 'Compare with your own growth',
    },
    evalLadder:
        'Your eval ladder sets the risk in the eval, so another risk or number of trades only changes the funded phase.',
    field: {
        bankroll: {
            info: 'Every card on this page uses this amount. The button fills in what your prop accounts have available.',
            label: 'Bankroll ($)',
        },
        'batch-attempts': {
            info: 'How many attempts you want to buy.',
            label: 'Attempts',
        },
        capacity: {
            info: 'The most accounts you hold at once, evals included. Empty means what the plan allows.',
            label: 'Accounts at the same time',
        },
        'curve-budgets': {
            info: 'Up to 10 amounts to compare.',
            label: 'Budgets ($)',
        },
        'cycle-days-a': {
            info: 'How long your own growth takes with your current risk.',
            label: 'Cycle (trading days)',
        },
        'cycle-days-b': {
            info: 'How long your own growth takes with risk B.',
            label: 'Cycle with risk B (trading days)',
        },
        'cycle-multiple-a': {
            info: 'How much you think your bankroll grows in one cycle. 2 means that it doubles.',
            label: 'Growth per cycle (×)',
        },
        'cycle-multiple-b': {
            info: 'How much you think your bankroll grows in one cycle with risk B.',
            label: 'Growth with risk B (×)',
        },
        horizon: {
            info: 'How far to look ahead.',
            label: 'Look ahead (trading days)',
        },
        'levers-request-sizes': {
            info: 'Up to 10 amounts to try.',
            label: 'Payout amounts to try ($)',
        },
        'levers-risks': {
            info: 'Up to 10 amounts to try.',
            label: 'Risks per trade to try ($)',
        },
        'levers-trades-per-day': {
            info: 'Up to 10 numbers to try.',
            label: 'Trades per day to try',
        },
        'loss-threshold': {
            info: 'The highest chance of a loss you accept. It decides which budget you need.',
            label: 'Accepted loss risk (%)',
        },
        'monthly-budget': {
            info: 'The most you spend on new attempts in one month of 21 trading days. A new month starts on the last day of a month in the table, so that month can show more.',
            label: 'Monthly budget ($)',
        },
        'payout-lag': {
            info: 'Trading days between a payout and the money in your account. Empty means 0.',
            label: 'Payout delay (trading days)',
        },
        reinvest: {
            info: 'The part of each payout that you use for new attempts.',
            label: 'Payouts used again (%)',
        },
        'risk-b': {
            info: 'The risk per trade you want to compare with your current one.',
            label: 'Risk B ($ per trade)',
        },
        'round-budget': {
            info: 'The most you spend on attempts in the whole period.',
            label: 'Total budget ($)',
        },
    },
    fixFields: 'Correct the marked field to see the result.',
    growth: {
        finalBad: 'At the end, bad case',
        finalGood: 'At the end, good case',
        finalMiddle: 'At the end, middle',
        measuredCycleDays: 'Days per cycle',
        multiple: 'Growth of the bankroll',
        own: 'With your own growth',
        ownCaption: '{cycle}, not a forecast',
    },
    levers: {
        changes: 'Amounts and points show the difference with how it is now.',
        deltaEvPerAttempt: 'Per attempt',
        deltaMonthlyNet: 'Net per month',
        deltaPass: 'Chance to pass the eval',
        deltaPays: 'Chance of a payout',
        empty: 'Enter your bankroll above and at least one list of values to try.',
        info: 'Change one thing at a time and see what it does to your results.',
        kind: {
            base: 'As it is now',
            'request-size': 'Amount per payout',
            risk: 'Risk per trade',
            'trades-per-day': 'Trades per day',
        },
        label: {
            conflictsWithEvalSizing:
                'Rows with another risk or number of trades do not follow {owner, select, user {your rules} other {the standard rules}} for evals.',
            requestUnchanged:
                'Rows with another payout amount do not change {owner, select, user {your rulebook} other {the standard rules}}.',
        },
        lever: 'What changes',
        lossRisk: 'Chance of a loss',
        named: '{name}: {value}',
        sameAsNow: 'Same as now',
        title: 'What makes the most difference?',
    },
    projection: {
        bankrollP10: 'Bad case',
        bankrollP50: 'Middle',
        bankrollP90: 'Good case',
        cardsBought: 'Attempts bought',
        empty: 'Enter your bankroll and how far to look ahead.',
        finalNetNegative: 'Chance of a loss after {days} trading days',
        info: 'What happens to your bankroll when you use payouts to buy new attempts.',
        month: 'Month',
        monthDay: '{month} (day {day})',
        monthEnds: 'Bankroll at the end of each month',
        monthEndTable: 'Bankroll per month',
        pathRuin: 'Chance that the bankroll runs out',
        payoutsP50: 'Payouts',
        showTable: 'Table per month',
        spendP50: 'Spend',
        tableNote: 'The middle for each month. Tap a month for the rest.',
        title: 'Your bankroll month by month',
    },
    rulebook: {
        notice: {
            'default-failed':
                'Your rulebook could not be loaded, so the standard rules are used.',
            'default-loading':
                'Your rulebook is loading. The standard rules are used until then.',
            'default-session-failed':
                'Your login could not be checked, so the standard rules are used.',
            'default-session-pending':
                'Checking your login. The standard rules are used until then.',
            'user-outdated':
                'Your rulebook could not be refreshed, so an earlier version is used.',
        },
        owner: {
            default: 'the standard rules',
            inputs: 'your inputs',
            user: 'your rulebook',
        },
        payoutBasis:
            'Counts with {payout} per payout, from {owner}, and leaves at least {cushion} in the account.',
    },
    sameEv: {
        empty: 'Enter your bankroll and risk B.',
        evPerAttempt: 'Expected per attempt',
        info: 'Two risks can earn the same per attempt, while one of them loses your bankroll much more often.',
        lossRisk: 'Chance of a loss with all attempts',
        noPayout: 'Chance of no payout',
        title: 'Per attempt: risk A and risk B',
    },
    setup: {
        attemptCost: 'Attempt cost',
        attemptPays: 'Chance that an attempt pays out',
        attemptsAffordable: 'Attempts you can buy',
        bankrollHint: 'What you can spend on attempts.',
        batchNetNegative:
            'Chance of a loss after {attempts, select, 1 {1 attempt} other {{attempts} attempts}}',
        budgetShort:
            'You need at least {budget} ({attemptsText} {attempts, plural, one {attempt} other {attempts}}) for the chance of a loss you accept',
        budgetWithAttempts:
            '{budget} ({attempts, select, 1 {1 attempt} other {{attempts} attempts}})',
        empty: 'Enter your bankroll to see what you can do with it.',
        horizonHint: '252 is one year.',
        ignoresPayoutSize: 'Does not look at the size of payouts.',
        info: 'How likely you lose money with this bankroll, and how much you need to be safer.',
        lossThresholdHint:
            'Empty uses {owner, select, user {your rulebook} other {the standard rules}}.',
        maxAttempts:
            'Your inputs allow {attempts, select, 1 {1 attempt} other {{attempts} attempts}}, but these figures count one attempt at a time.',
        minimumBudget: 'Bankroll you need',
        moreFields: 'More limits',
        noPayout:
            'Chance of no payout in {attempts, select, 1 {1 attempt} other {{attempts} attempts}}',
        noPositiveEdge: 'You lose money on average.',
        noPositiveEdgeDetail:
            'No bankroll makes this safe, so your bankroll and accepted loss risk only show how many attempts you can buy. Change your inputs first.',
        perAttempt: 'Per attempt',
        reinvestHint: 'Empty keeps everything.',
        thresholdNotSet: 'Fill in the loss risk you accept.',
        title: 'Your bankroll',
        useAvailable: 'Use {amount}',
        yourBudget: 'Your bankroll',
    },
    setupRealized: {
        attemptPays: 'Attempts that paid out',
        batchNetNegative:
            'Chance of a loss after {attempts, select, 1 {1 attempt} other {{attempts} attempts}}',
        emptyLead: 'Your own figures appear once an attempt has ended.',
        emptyTitle: 'No ended attempts yet',
        failure: 'Your own figures could not be loaded.',
        heading: 'From your own accounts',
        label: 'Your own',
        minimumBudget: 'Bankroll you need',
        noPayout:
            'Chance of no payout in {attempts, select, 1 {1 attempt} other {{attempts} attempts}}',
        noPositiveEdge:
            'Your ended attempts lost money on average, so no bankroll makes this safe.',
        sampleNote: '{note}.',
        sampleSize: '{count, select, 1 {1 attempt} other {{count} attempts}}',
        source: 'Based on {count} attempts that ended or had time for a payout; copied accounts count once.',
        tooFew: 'You have {count, plural, one {# attempt} other {# attempts}} that ended or had time for a payout. From {minimum} on, your own chance and bankroll are shown here.',
    },
    strategy: {
        heading: 'Risk {label}',
        headingWithRisk: 'Risk {label}: {risk} per trade',
    },
    tab: {
        attempts: 'Attempts',
        compare: '2 risks',
        'look-ahead': 'Look ahead',
        'what-if': 'What if',
    },
    twoStrategies: {
        conflict:
            'Another risk than now does not follow {owner, select, user {your rules} other {the standard rules}} for evals.',
        empty: 'Enter your bankroll, how far to look ahead, and risk B.',
        info: 'Compares your current risk (A) with another risk (B). Everything else stays the same.',
        riskA: 'Risk A is {risk}, from your inputs.',
        title: 'Your risk against another one',
    },
} as const;
