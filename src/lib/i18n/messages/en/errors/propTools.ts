export const propToolsErrorMessages = {
    copyGroup: {
        mixedBasis:
            'The accounts of a copy group must have the same {basis, select, commission {commission} fundedHorizonDays {number of funded days} intradayPathStepsPerR {steps within a day} rrRatio {reward to risk} other {win rate}}. Now they differ: {values}.',
        noMembers: 'A copy group needs at least one account',
        planNotFound: '{firm} has no plan “{plan}”.',
    },
    copySplit: {
        duplicate: 'Enter each number only once.',
        empty: 'Enter at least one number, for example 1, 2, 10.',
        splitRange: 'Enter whole numbers from 1 to {max}.',
        tooMany: 'Enter at most {max} numbers.',
        totalRisk: 'Enter an amount above 0.',
    },
    ladder: {
        emptyGrid:
            'There are no ladders to compare. Choose a wider range or a smaller step.',
        planNotFound: '{firm} does not offer this plan.',
        workerFailed: 'The search for ladders stopped. Try again.',
    },
    link: {
        discount:
            'the {field, select, act {discount on the activation fee} eval {discount on the eval fee} msub {discount on the monthly fee} other {discount on the reset fee}} must be between {min, number}% and {max, number}%',
        entry: '{item, select, scenario {scenario} other {account group}} {position}: {issue}',
        entryInvalid:
            '{item, select, scenario {scenario} other {account group}} {position} cannot be read',
        field: {
            accounts:
                'the number of accounts must be a whole number from {min, number} to {max, number}',
            correlation: 'the way accounts trade together is not known',
            count: 'the number must be a whole number of 1 or more',
            dayStop: 'the day stop is not known',
            firmId: 'the firm is missing',
            groups: 'the number of groups must be a whole number from 1 up to the number of accounts',
            id: 'a part of the link is missing',
            instrument: 'the instrument must be empty or one of {symbols}',
            label: 'the name is missing',
            linkActivationDiscount:
                'it is not clear whether the activation gets the same discount',
            planId: 'the plan is missing',
            riskPerTrade:
                'the risk per trade must be between {min, number, usd} and {max, number, usd}',
            rrRatio:
                'the reward to risk must be between {min, number}:1 and {max, number}:1',
            stopPoints:
                'the stop must be empty or between {min, number} and {max, number} points',
            tradesPerDay:
                'the trades per day must be a whole number from {min, number} to {max, number}',
            winrate: 'the win rate must be between {min}% and {max}%',
        },
        instrumentStopPair:
            'fill in both the instrument and the stop, or leave both empty',
        notPortfolio: 'the list of accounts cannot be read',
        notScenarioList: 'the list of scenarios cannot be read',
        planNotOffered: '{firm} does not offer this plan',
        scenarioCount: 'there must be 1 to {max, number} scenarios',
        unknownDayStop: 'the day stop is not known',
        unknownFirm: 'the firm is not known',
        unreadable:
            'the {parameter, select, ds {day stop} dp {eval ladder} pf {list of accounts} other {list of scenarios}} in the link cannot be read',
        unusableEvalLadder: 'the eval ladder does not fit this plan',
    },
    portfolio: {
        accountsCapped: '{firm} allows at most {max}.',
        pickPlan: 'Pick a plan this firm offers.',
    },
    scenario: {
        nameTooLong: 'Use at most {max} characters for the name.',
        queryTooLong:
            'This scenario is too large to save: more than {limit, number} characters. Remove some of the inputs.',
    },
    simulation: {
        failed: 'The simulation cannot run with these inputs, so there is no result. Change an input to try again.',
        incompleteBatch: 'The simulation did not finish. Try again.',
        invalidResponse:
            'The result of the simulation could not be read. Try again.',
        noLifetimeCap: 'This plan has no limit on payouts in total.',
        planRulesChanged:
            'The rules of this plan have changed. Reload the page.',
        planUnavailable: 'This plan is not available. Choose another plan.',
        workerFailed: 'The simulation stopped. Try again.',
    },
    worker: {
        backgroundFailed: 'The calculation stopped. Try again.',
        copiesAboveLimit:
            'You copy your trades to {copies} accounts, so fill in at least {copies} accounts at the same time.',
        planNotFound: 'This plan was not found. Reload the page.',
        toolsFailed: 'The calculation stopped. Try again.',
        unavailable:
            'This browser cannot do the calculations. Use a newer browser.',
        unexpectedLabResponse:
            'The result of the calculation could not be read. Try again.',
        unknown: 'The calculation stopped. Try again.',
    },
} as const;
