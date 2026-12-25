export const accountDetailRiskCheckMessages = {
    accountLost: 'If you lose this trade, you lose the account.',
    basis: {
        entered:
            'With {wins, plural, one {{wins, number} win} other {{wins, number} wins}} and {losses, plural, one {{losses, number} loss} other {{losses, number} losses}} today.',
        invalid:
            'As the first trade of the day, because the numbers above are not valid.',
        none: 'As the first trade of the day.',
    },
    field: {
        losses: 'Losses today',
        risk: 'Risk you want to take ($)',
        wins: 'Wins today',
    },
    invalidCounts: 'Enter whole numbers from 0 to {max}.',
    invalidRisk: 'Enter an amount above {zero}, up to {max}.',
    logViolation: 'Add violation',
    notRun: 'This could not be checked for this account.',
    placement: 'Your rule {reason}.',
    recordedRisk: 'Your real risk was {risk}',
    recordedViolations: 'your violations',
    remaining: 'If you lose this trade, {amount} of your cushion is left.',
    verdict: {
        aboveRung: '{excess} more than your rule of {rung}.',
        aboveStoppedPlan:
            'Your rules say stop for today{stop, select, none {} other { ({stop})}}; this is {excess} too much.',
        aboveSuggested:
            'Within your rules, but {excess} more than the simulation finds best.',
        withinPlan: 'Within your rules.',
    },
    violationRecorded: 'Violation added.',
    waiting: 'Enter a risk to see whether it fits your rules.',
} as const;
