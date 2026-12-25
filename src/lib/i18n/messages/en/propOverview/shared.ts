export const propOverviewSharedMessages = {
    attempts:
        '{count, plural, one {{count, number, ::group-off} attempt} other {{count, number, ::group-off} attempts}}',
    counting: {
        accounts:
            '{count, plural, one {{count, number} account} other {{count, number} accounts}}{independent, select, same {} other { ({independent} without copies)}}',
        attempts:
            '{count, plural, one {{count, number, ::group-off} attempt} other {{count, number, ::group-off} attempts}}{independent, select, same {} other { ({independent} without copies)}}',
        number: '{count}{independent, select, same {} other { ({independent})}}',
    },
    engineFailure: 'Some figures could not be calculated: {error}',
    howCalculated: 'How this is calculated',
    leftOut: 'Not in this table',
    modeledSessions: '{value} days ± {error}',
    noModeledAccount: 'No account with a plan yet',
    notAvailable: 'Not available',
    notSimulated: {
        noOpenAccount: 'Only plans you have an open account on are simulated.',
        severalOptions:
            'Your accounts on this plan use different options, so there is no single expected figure.',
    },
    pending: 'Being calculated',
    pooledRate:
        '{value} ({error, select, none {} other {± {error}, }}{lower, select, none {} other {between {lower} and {upper}, }}from {n})',
    rateFrom:
        'A percentage appears from {attempts} attempts, or from {accounts} funded accounts.',
    sampledAmount:
        '{value}{lower, select, none {} other { (between {lower} and {upper})}}, from {n}',
    sampledCount: '{value}, from {n}',
    sessions:
        '{value} days ({error, select, none {} other {± {error}, }}from {n})',
    source: {
        accounts: 'accounts',
        copyGroups: 'copy groups',
        decisions: 'decisions',
        events: 'events',
        fees: 'fees',
        firmStatements: 'totals of your firms',
        payouts: 'payouts',
        rounds: 'rounds',
        rulebook: 'rulebook',
        snapshots: 'latest balances',
        transfers: 'deposits and withdrawals',
        violations: 'violations',
    },
    tooFew: 'Too few results for a percentage.',
    trials: '{trials} simulations',
    undatedPaidPayouts:
        '{count, plural, one {{count, number} payout has} other {{count, number} payouts have}} no date and {count, plural, one {is} other {are}} not counted here.',
    unresolvedAccounts:
        '{count, plural, one {{count, number} account} other {{count, number} accounts}} with an old plan {count, plural, one {is} other {are}} not counted here.',
} as const;
