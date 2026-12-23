export const propToolsErrorMessages = {
    copyGroup: {
        mixedBasis:
            'Copy-group members must share one {basis, select, commission {commission per round trip} fundedHorizonDays {funded horizon} intradayPathStepsPerR {intraday path resolution} rrRatio {reward to risk ratio} other {win rate}} to trade one outcome stream, but they differ: {values}.',
        noMembers: 'a copy group needs at least one member',
        planNotFound: 'Plan "{plan}" not found for firm "{firm}".',
    },
    copySplit: {
        duplicate: 'a split appears more than once',
        empty: 'enter at least one split, for example 1, 2, 10',
        splitRange:
            'each split must be a whole number of accounts from 1 to {max}',
        tooMany: 'enter at most {max} splits',
        totalRisk: 'total risk must be a positive dollar amount',
    },
    ladder: {
        emptyGrid: 'The grid is empty. Widen the risk range or step.',
        planNotFound: 'Plan not found for firm "{firm}".',
        workerFailed: 'The ladder search worker failed.',
    },
    link: {
        discount:
            '{field, select, act {activation fee discount} eval {eval fee discount} msub {monthly subscription discount} other {reset fee discount}} must be between {min, number}% and {max, number}%',
        entry: '{item, select, scenario {scenario} other {portfolio entry}} {position}: {issue}',
        entryInvalid:
            '{item, select, scenario {scenario} other {portfolio entry}} {position} is not {item, select, scenario {a lab scenario} other {a portfolio entry}}',
        field: {
            accounts:
                'accounts must be a whole number from {min, number} to {max, number}',
            correlation: 'account mode is not one the lab knows',
            count: 'count must be a whole number of 1 or more',
            dayStop: 'day-stop rule is not one the lab knows',
            firmId: 'firm must be text',
            groups: 'groups must be a whole number from 1 up to the number of accounts',
            id: 'id must be text',
            instrument: 'instrument must be empty or one of {symbols}',
            label: 'name must be text',
            linkActivationDiscount:
                'linked activation discount must be on or off',
            planId: 'plan must be text',
            riskPerTrade:
                'risk per trade must be between {min, number, usd} and {max, number, usd}',
            rrRatio:
                'reward to risk must be between {min, number} and {max, number}',
            stopPoints:
                'stop points must be empty or between {min, number} and {max, number} points',
            tradesPerDay:
                'trades per day must be a whole number from {min, number} to {max, number}',
            winrate: 'win rate must be between {min}% and {max}%',
        },
        instrumentStopPair:
            'instrument and stop points must both be set or both be empty',
        notPortfolio:
            'the portfolio parameter is not a list of portfolio entries',
        notScenarioList: 'the lab parameter is not a list of scenarios',
        planNotOffered: 'plan is not one {firm} offers',
        scenarioCount:
            'the lab parameter must hold 1 to {max, number} scenarios',
        unknownDayStop: 'the day stop rule is not one the calculator knows',
        unknownFirm: 'firm is not one the calculator knows',
        unreadable:
            'the {parameter, select, ds {day stop rule} dp {eval ladder} pf {portfolio} other {lab}} parameter is not readable base64 JSON',
        unusableEvalLadder: 'the eval ladder is not one the calculator can use',
    },
    portfolio: {
        accountsCapped: '{firm} caps at {max}.',
        pickPlan: 'Pick a plan this firm offers.',
    },
    scenario: {
        nameTooLong: 'Names can be at most {max} characters.',
        queryTooLong:
            "This scenario's link is over {limit, number} characters, so it cannot be saved to your account.",
    },
    simulation: {
        failed: 'The simulation could not run for these inputs, so there is no result to show. Change an input to run it again.',
        incompleteBatch: 'The simulation batch returned incomplete results.',
        invalidResponse: 'Invalid simulation response.',
        noLifetimeCap: 'This plan does not have a lifetime dollar cap.',
        planRulesChanged:
            'The plan rules have changed. Reload before simulating.',
        planUnavailable: 'The selected plan is unavailable.',
        workerFailed: 'Simulation worker failed.',
    },
    worker: {
        backgroundFailed: 'The background worker failed.',
        planNotFound: '{worker}: no plan for firm "{firm}" serial "{serial}"',
        toolsFailed: 'The tools worker failed.',
        unavailable: 'Web workers are not available in this browser.',
        unexpectedLabResponse:
            'The tools worker answered the strategy lab with an unexpected response.',
        unknown: 'Unknown worker error.',
    },
} as const;
