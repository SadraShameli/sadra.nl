const HORIZON_INFO = 'How far to look ahead.';
const REINVEST_INFO =
    'The part of each payout for new attempts, from 0 to 1. Empty means that you keep everything.';

export const bankrollMessages = {
    batch: {
        attempts: 'Attempts',
        attemptsInfo: 'How many attempts you want to buy.',
        attemptsPlaceholder: 'For example 40',
        compoundDistribution: 'From the simulation',
        crossCheck: 'Quick estimate',
        crossCheckCaption: 'Only to compare with',
        empty: 'Enter a number of attempts to see the result.',
        fundedValueRatio: 'Payouts for each $1 of cost',
        info: 'What a fixed number of attempts earns, and the chance that they lose money together.',
        lossProbability: 'Chance of a loss',
        meanNet: 'Expected net',
        title: 'A number of attempts',
    },
    curve: {
        attempts: 'Attempts',
        budget: 'Budget',
        budgets: 'Budgets',
        budgetsInfo:
            'Up to {max} amounts in dollars, with commas between them.',
        budgetsPlaceholder: 'For example 5000, 10000, 20000',
        empty: 'Enter budgets to see what each one brings.',
        expectedNet: 'Expected net',
        expectedPayouts: 'Expected payouts',
        expectedSpend: 'Expected spend',
        info: 'How many attempts each budget buys and what they earn.',
        lossProbability: 'Chance of a loss',
        netP10: 'Net, bad case',
        netP90: 'Net, good case',
        notPriced: 'This budget was not calculated.',
        table: 'Spend and payout per budget',
        title: 'Spend and payouts',
        tooMany: 'Enter at most {max} budgets.',
    },
    cycle: {
        days: 'Days per cycle',
        daysInfo: 'Optional. Trading days in one cycle.',
        description: '× {multiple} every {days} trading days',
        heading: 'Your own growth',
        illustration:
            'Example with your own growth, not a forecast ({cycle}): <figure></figure>',
        info: 'Optional. Fill in how much you think your bankroll grows per cycle and see where that leads.',
        multiple: 'Growth per cycle',
        multipleInfo: 'Optional. 2 means that the bankroll doubles.',
    },
    emptyTitle: 'No result yet',
    growth: {
        measuredCycleDays: 'Days per cycle',
        multiple: 'Growth of the bankroll',
    },
    levers: {
        bankroll: 'Bankroll',
        bankrollInfo: 'The amount you can lose, in dollars.',
        bankrollPlaceholder: 'Enter your bankroll',
        deltaEvPerAttempt: 'Expected per attempt',
        deltaLossRisk: 'Difference in chance of a loss',
        deltaMonthlyNet: 'Difference in net per month',
        deltaPass: 'Difference in chance to pass',
        deltaPays: 'Difference in chance of a payout',
        empty: 'Enter your bankroll and at least one list of values to try.',
        info: 'Change one thing at a time and see what it does to your results.',
        kind: {
            base: 'As it is now',
            'request-size': 'Amount per payout',
            risk: 'Risk',
            'trades-per-day': 'Trades per day',
        },
        label: {
            conflictsWithEvalSizing: 'Not according to your rules for evals',
            requestUnchanged: 'Your payout amount stays the same',
        },
        lever: 'What changes',
        lossRisk: 'Chance of a loss',
        note: 'Note',
        requestSizes: 'Amount per payout',
        requestSizesInfo:
            'Amounts to try in dollars, with commas between them.',
        requestSizesPlaceholder: 'For example 500, 1000',
        risks: 'Risk per trade',
        risksInfo: 'Amounts to try in dollars, with commas between them.',
        risksPlaceholder: 'For example 200, 300',
        title: 'What if you change one thing',
        tradesPerDay: 'Trades per day',
        tradesPerDayInfo: 'Numbers to try, with commas between them.',
        tradesPerDayPlaceholder: 'For example 1, 2',
        value: 'Value',
    },
    listIssue: {
        numbers: 'Enter numbers above 0, with commas between them.',
        'whole-numbers':
            'Enter whole numbers above 0, with commas between them.',
    },
    notSet: 'Not set',
    projection: {
        bankrollP10: 'Bad case',
        bankrollP50: 'Middle',
        bankrollP90: 'Good case',
        capacity: 'Accounts at the same time',
        capacityInfo:
            'Optional. The most accounts you hold at once, evals included. Empty means what the plan allows.',
        cardsBought: 'Attempts bought',
        empty: 'Enter a starting bankroll and a period.',
        finalNetNegative: 'Chance of a loss at the end',
        horizon: 'Trading days',
        horizonInfo: HORIZON_INFO,
        info: 'What happens when you use payouts to buy new attempts.',
        month: 'Month',
        monthDay: '{month} (day {day})',
        monthEnds: 'Bankroll at the end of each month',
        monthEndTable: 'Bankroll per month',
        monthlyBudget: 'Monthly budget',
        monthlyBudgetInfo:
            'Optional. The most you spend on new attempts in one month.',
        pathRuin: 'Chance that the bankroll runs out',
        payoutLag: 'Days until a payout arrives',
        payoutLagInfo:
            'Trading days between a payout and the money in your account. Empty means 0.',
        payoutsP50: 'Payouts',
        reinvest: 'Part used again',
        reinvestInfo: REINVEST_INFO,
        roundBudget: 'Total budget',
        roundBudgetInfo:
            'Optional. The most you spend on attempts in the whole period.',
        spendP50: 'Spend',
        start: 'Starting bankroll',
        startInfo: 'The cash you start with, in dollars.',
        title: 'Look ahead',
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
        owner: { default: 'the standard rules', user: 'your rulebook' },
    },
    sameEv: {
        bankroll: 'Bankroll',
        bankrollInfo: 'The amount both strategies spend from, in dollars.',
        bankrollPlaceholder: 'Enter your bankroll',
        empty: 'Enter your bankroll and a risk for strategy B.',
        evPerAttempt: 'Expected per attempt',
        info: 'Two risks can earn the same per attempt, while one of them loses your bankroll much more often.',
        lossRisk: 'Chance of a loss',
        noPayout: 'Chance of no payout',
        title: 'Same result, different risk',
    },
    setup: {
        attemptCost: 'Attempt cost',
        attemptPays: 'Chance that an attempt pays out',
        attemptsAffordable: 'Attempts you can buy',
        batchNetNegative: 'Chance of a loss',
        budget: 'Budget',
        budgetInfo: 'What you can spend on attempts, in dollars.',
        budgetPlaceholder: 'Enter your budget',
        budgetShort:
            'You need at least {budget} ({attemptsText} {attempts, plural, one {attempt} other {attempts}}) for the chance of a loss you accept',
        budgetWithAttempts:
            '{budget} ({attempts, select, 1 {1 attempt} other {{attempts} attempts}})',
        empty: 'Enter a budget to see what you can do with it.',
        headline: 'Main figure',
        ignoresPayoutSize: 'Does not look at the size of payouts',
        info: 'How likely you lose money with this budget, and how much you need to be safer.',
        lossThreshold: 'Accepted loss risk',
        lossThresholdInfo:
            'Optional. From 0 to 0.5, so 0.1 is 10%. Empty uses your rulebook.',
        lossThresholdPlaceholder: 'For example 0.1',
        maxAttempts:
            'Your inputs allow {attempts, select, 1 {1 attempt} other {{attempts} attempts}}, but these figures count one attempt at a time.',
        minimumBudget: 'Budget you need',
        noPayout:
            'Chance of no payout in {attempts, select, 1 {1 attempt} other {{attempts} attempts}}',
        noPositiveEdge:
            'You lose money on average, so no budget makes this safe.',
        perAttempt: 'Per attempt',
        thresholdNotSet: 'Not filled in',
        title: 'Your budget',
        useAvailable: 'Use your available bankroll ({amount})',
        yourBudget: 'Your budget',
    },
    setupRealized: {
        attemptPays: 'Attempts that paid out',
        batchNetNegative: 'Chance of a loss',
        emptyLead: 'Your own figures appear once an attempt has ended.',
        emptyTitle: 'No ended attempts yet',
        failure: 'Your own figures could not be loaded.',
        heading: 'From your own accounts',
        label: 'Your own',
        minimumBudget: 'Budget you need',
        noPayout:
            'Chance of no payout in {attempts, select, 1 {1 attempt} other {{attempts} attempts}}',
        noPositiveEdge:
            'Your ended attempts lost money on average, so no budget makes this safe.',
        sampleNote: '{note}.',
        sampleSize: '{count, select, 1 {1 attempt} other {{count} attempts}}',
        source: 'Based on {count} ended attempts; copied accounts count once.',
    },
    strategy: {
        conflict: 'Strategy B: {warning}',
        heading: 'Strategy {label}',
        risk: 'Risk of strategy B',
        riskInfo:
            'Risk per trade in dollars. Strategy A uses the risk from your inputs.',
        riskPlaceholder: 'For example 500',
    },
    twoStrategies: {
        cycleDays: 'Days per cycle {label}',
        cycleDaysInfo:
            'Optional. Trading days in one cycle of strategy {label}.',
        cycleInfo:
            'Optional. Fill in your own growth per cycle for both strategies to compare them.',
        cycleMultiple: 'Growth per cycle {label}',
        cycleMultipleInfo:
            'Optional. 2 means that the bankroll of strategy {label} doubles.',
        empty: 'Enter a starting bankroll, a period and a risk for strategy B.',
        finalBankroll: 'Bankroll at the end (bad, middle, good case)',
        horizon: 'Trading days',
        horizonInfo: HORIZON_INFO,
        illustration:
            'Example with your own growth, strategy {label} ({cycle}): <figure></figure>',
        illustrationLabel: 'Example with your own growth',
        info: 'Compares your current risk (A) with another risk (B). The other settings come from “Look ahead”.',
        reinvest: 'Part used again',
        reinvestInfo: REINVEST_INFO,
        start: 'Starting bankroll',
        startInfo: 'The cash both strategies start with, in dollars.',
        title: 'Two strategies',
    },
} as const;
