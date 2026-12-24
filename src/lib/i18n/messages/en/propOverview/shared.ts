export const propOverviewSharedMessages = {
    attempts:
        '{count, plural, one {{count, number, ::group-off} attempt} other {{count, number, ::group-off} attempts}}',
    counting: {
        accounts:
            '{count, plural, one {{count, number} account} other {{count, number} accounts}}, {independent} independent',
        attempts:
            '{count, plural, one {{count, number, ::group-off} attempt} other {{count, number, ::group-off} attempts}}, {independent} independent',
    },
    engineFailure: 'The engine cards could not be computed: {error}',
    modeledSessions: '{value} sessions (SE {error})',
    noModeledAccount: 'No account with a modeled plan yet',
    notAvailable: 'Not available',
    pending: 'Pending',
    pooledRate:
        '{value} ({error, select, none {} other {SE {error}, }}{lower, select, none {} other {95% CI {lower} to {upper}, }}n = {n})',
    sampledAmount:
        '{value}{lower, select, none {} other { (95% CI {lower} to {upper})}}, n = {n}',
    sampleLevel: {
        adequate: 'adequate sample',
        low: 'low sample',
        none: 'no sample',
    },
    sessions:
        '{value} sessions ({error, select, none {} other {SE {error}, }}n = {n})',
    source: {
        accounts: 'accounts',
        copyGroups: 'copy groups',
        decisions: 'sizing decisions',
        events: 'account events',
        fees: 'fees',
        firmStatements: 'firm statements',
        payouts: 'payouts',
        rounds: 'rounds',
        rulebook: 'rulebook',
        snapshots: 'latest balances',
        transfers: 'bankroll deposits and withdrawals',
        violations: 'rule violations',
    },
    trials: '{trials} trials',
    undatedPaidPayouts:
        '{count, plural, one {{count, number} paid payout has} other {{count, number} paid payouts have}} no paid date; {count, plural, one {it is} other {they are}} left out of the as-of cash, the available bankroll and ROI.',
    unresolvedAccounts:
        '{count, plural, one {{count, number} account} other {{count, number} accounts}} with a plan that is no longer modeled {count, plural, one {is} other {are}} not counted here.',
} as const;
