export const propOverviewFunnelMessages = {
    bustSplit: {
        failed: 'The bust diagnosis split could not be computed because your {sources} could not be loaded; busts are shown as not applicable, not assumed within-plan.',
        pending:
            'The bust diagnosis split is not shown yet because your rule violations and sizing decisions are still loading; busts are shown as not applicable, not assumed within-plan.',
        ready: 'Each busted account is diagnosed by the same rule as the account detail page: Structural when its recorded cause is a rule breach, a violation is recorded in the attempt window, or a decision shows risk taken above what was accepted; Within-plan needs at least one sizing decision in that window with risk followed and a Maximum drawdown cause, and a decision with no recorded actual risk counts as risk followed; every other busted account is Unknown.',
    },
    dollarsTitle:
        'Dollars per stage (fees of the accounts that reached this stage)',
    gap: '{stage}: {perAttempt} per attempt, {perMonth} per month versus the engine.',
    gapNoiseUnknown:
        '{stage}: {perAttempt} per attempt, {perMonth} per month versus the engine; noise unknown, a standard error is missing for this figure.',
    gapNotTested:
        '{stage}: {perAttempt} per attempt, {perMonth} per month versus the engine; not tested for noise.',
    invalid:
        'The funnel diagnostic could not be computed: a modeled or realized figure is outside its valid range, such as a rate above 100 percent or a negative amount.',
    issuesLabel: 'Funnel diagnostic issues by plan',
    ledgerOnly:
        '{count, plural, one {{count, number} ledger-only account counts from its} other {{count, number} ledger-only accounts count from their}} stored stage and paid payouts; whether {count, plural, one {it} other {they}} passed an evaluation is not known.',
    majorityVote:
        'Accounts bought together in one copy group count once: the group counts as a success only when more than half of its accounts succeeded, and a tie counts as a failure.',
    netPayouts: 'Net payouts',
    noWeakness:
        'No stage differs from the engine beyond noise, so no weakness is named; a stage without a standard error on both sides is not ranked.',
    noWeaknessUntested:
        'No stage differs from the engine beyond noise, so no weakness is named; a stage without a standard error on both sides is not ranked. The largest gap is in {stages}, which cannot be tested for noise.',
    pending:
        'The biggest-weakness ranking is pending the engine cards: no modeled run is compared against these realized numbers yet.',
    stage: {
        firstPayout: 'First payout',
        funded: 'Funded',
        movedLive: 'Moved live',
        passed: 'Passed',
        purchased: 'Purchased',
    },
    structuralBusts: 'Structural busts',
    unknownBusts: 'Unknown busts',
    untestedLabel: 'Untested stages by plan',
    weakness: {
        largest: 'Biggest weakness vs the engine beyond noise: {plan}, {gap}',
        largestUntested:
            'Biggest weakness vs the engine beyond noise: {plan}, {gap} A larger gap in {stages} cannot be tested for noise.',
        line: 'Biggest weakness, {plan}: {gap}',
    },
    weaknessLabel: 'Biggest weakness by plan',
    weaknessStage: {
        'attempt-cost': 'Attempt cost',
        'average-payout': 'Average payout',
        'pass-rate': 'Pass rate',
        'payout-rate': 'Payout rate',
        'payouts-per-paid-funded': 'Payouts per paid funded account',
    },
    withinPlanBusts: 'Within-plan busts',
} as const;
