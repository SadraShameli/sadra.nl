export const descriptionMessages = {
    inputHint: {
        maxEvalDays: 'An eval that takes longer than this counts as failed.',
    },
    kpi: {
        avgDaysToPass:
            'Trading days in the simulations that passed. The value is the middle one: half pass sooner, half later.',
        breakEven:
            'The profit on a funded account that pays back all your fees.',
        breakevenPassRate:
            'How often you must pass to earn back the cost. Above it you make money.',
        daysToPass:
            'How long it takes to pass. A narrow chart means that it takes about the same time every time.',
        evalPass:
            'How many simulations reach the profit target within the rules and in time.',
        evPerAttempt:
            'What one attempt earns on average, after all fees. It does not count how long the attempt takes.',
        expectancy:
            'What you earn per trade on average. Above 0 you make money.',
        expectedAttempts:
            'How many attempts you need on average until you pass.',
        expectedSpend:
            'What you spend on average, resets included. The second amount is enough in 9 out of 10 cases.',
        finalBalance: 'Where the balance ends in all simulations.',
        firstPayout:
            'The average trading day of the first payout, counted from the start of the eval.',
        fundedSurvival:
            'How many simulations pass the eval and then keep the funded account.',
        maxDrawdown:
            'The largest fall from the highest balance; payouts do not count. It can be larger than the loss limit, because that limit stops rising at some point or only moves at the end of the day.',
        maxLosingStreak:
            'The most losing trades in a row. In 19 out of 20 simulations it is the second number or fewer.',
        monthlyNet:
            'What you earn per month on average, after all fees and lost attempts. A month is {days} trading days.',
        payoutProbabilityGivenFunded:
            'How many funded accounts get at least one payout.',
        payoutsPerFundedAccount:
            'The average number of payouts of a funded account. Accounts without a payout count as 0.',
        profitFactor:
            'Everything you win divided by everything you lose. Above 1.5 is healthy, below 1 you lose money.',
        rewardToRisk:
            'What you win on a winning trade compared with what you lose on a losing one. With 2:1 you win twice as much.',
        risk5Losses:
            'How many simulations have at least 5 losing trades in a row.',
        roiOnCost: 'Net profit as a percentage of the fees you paid.',
        totalCost:
            'All fees of one cycle on average: the eval, new attempts and activation.',
        tradesPerPass: 'The average number of eval trades until you pass.',
    },
    panel: {
        cashFlow:
            'Your money over time: you buy evals, start again after a loss and receive payouts. In the band lie 8 out of 10 results, the line is the middle one.',
        'days-to-pass-hist':
            'How many trading days it takes to pass. A long tail on the right means that some attempts take very long.',
        drawdown:
            'How far each simulated account is below its highest balance; payouts do not count. A funded account starts at $0 again. When the time for the eval is up only funded accounts go on, so the bold line can jump.',
        drawdownDuration:
            'Days below the top, days until a new top, and the gain you need to get back.',
        equity: 'Every thin line is one simulated account, the thick line is the middle one. When the time for the eval is up only funded accounts go on. They started again at the starting balance, so the bold line can drop without a loss.',
        'final-balance-hist':
            'Where the balance ends in all simulations. Two peaks mean that accounts either pass or are lost.',
        firmComparison:
            'Your inputs at every firm, with the plan closest to your account size.',
        optimalRiskSweep:
            'Your inputs with 10 different risks per trade. The star marks the best one for your goal and does not look at your own rules.',
        'pass-rate': 'How many simulations have passed by each day.',
        'payout-count':
            'How many payouts a funded account gets. The bar at 0 is the chance of no payout.',
        planComparison:
            'All plans of this firm with your inputs. Target to drawdown shows how much profit you need compared with what you may lose: {scale}.',
        portfolio:
            'Put accounts of different firms together and see what they cost and earn in total.',
        resilience:
            'The most losses your account survives, next to the worst streak in the simulation, and the risk that is still safe.',
        returnsBreakdown:
            'What you earn per year, month and week, and what one pass takes.',
        riskReturn:
            'Compares what you earn with how much the balance moves and falls. Higher is better, except for the Ulcer index: there lower is better.',
        ruleStressTest:
            'Your net per month with lower limits, a higher target and a smaller share of payouts.',
        sensitivityFundedSurvival:
            'The chance to pass the eval and stay funded, for each win rate and reward to risk.',
        sensitivityNet:
            'What you earn per month, for each win rate and reward to risk.',
        sensitivityPass:
            'The chance to pass the eval, for each win rate and reward to risk. The stronger the shade, the higher the chance. Your own cell has a border.',
        strategyAnalysis:
            'How much you earn per trade, how sure that is and how it compares with the risk.',
        strategyDNA:
            'What you earn per trade and how far your win rate is above break-even. Kelly is the risk that grows money fastest in theory; most traders take half of it.',
        tailRisk:
            'The loss in the worst 5% and 1% of the simulations, and the chance of a large gain.',
    },
} as const;
