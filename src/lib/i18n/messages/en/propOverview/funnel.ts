export const propOverviewFunnelMessages = {
    bustSplit: {
        failed: 'Why accounts were lost is not shown: your {sources} could not be loaded.',
        pending: 'Why accounts were lost appears once everything is loaded.',
        ready: '“Rule broken” means that a rule was broken or you took too much risk. “Followed the plan” means that you kept to it and still lost.',
    },
    copies: 'Between brackets: copied accounts counted once.',
    dollarsTitle: 'Money per stage',
    gap: '{stage}: {perAttempt} per attempt, {perMonth} per month compared with the simulation.',
    gapNoiseUnknown:
        '{stage}: {perAttempt} per attempt, {perMonth} per month compared with the simulation. This can be luck.',
    gapNotTested:
        '{stage}: {perAttempt} per attempt, {perMonth} per month compared with the simulation. This can be luck.',
    info: 'How far your accounts get at each firm. The more of them reach a payout, the better.',
    invalid:
        'This could not be calculated: one of the figures cannot be right.',
    issuesLabel: 'Not calculated',
    ledgerOnly:
        '{count, plural, one {{count, number} account without a plan counts with its} other {{count, number} accounts without a plan count with their}} current stage and payouts.',
    majorityVote:
        'Accounts bought together in one copy group count once, as passed when more than half of them did.',
    netPayouts: 'Payouts received',
    notReached: 'No account got this far.',
    noWeakness: 'No stage is clearly worse than expected.',
    noWeaknessUntested:
        'No stage is clearly worse than expected. The largest difference is in {stages}, but that can be luck.',
    pending: 'Your weakest stage appears once the simulation is done.',
    stage: {
        firstPayout: 'First payout',
        funded: 'Funded',
        movedLive: 'Went live',
        passed: 'Passed',
        purchased: 'Purchased',
    },
    structuralBusts: 'Lost, rule broken',
    unknownBusts: 'Lost, reason unknown',
    untestedLabel: 'Can be luck',
    weakness: {
        largest: 'Your weakest stage: {plan}, {gap}',
        largestUntested:
            'Your weakest stage: {plan}, {gap} The difference in {stages} is larger, but that can be luck.',
        line: 'Weakest stage, {plan}: {gap}',
    },
    weaknessLabel: 'Weakest stage per plan',
    weaknessStage: {
        'attempt-cost': 'Cost per attempt',
        'average-payout': 'Average payout',
        'pass-rate': 'Pass rate',
        'payout-rate': 'Accounts with a payout',
        'payouts-per-paid-funded': 'Payouts per account that pays out',
    },
    withinPlanBusts: 'Lost, plan followed',
} as const;
