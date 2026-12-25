export const propOverviewKpisMessages = {
    averagePayout: {
        empty: 'No payouts yet',
        label: 'Average payout',
    },
    cashNote: {
        futureDatedRows:
            '{count, plural, one {{count, number} row has} other {{count, number} rows have}} a date in the future and {count, plural, one {is} other {are}} not counted.',
    },
    expectedNet: {
        allRefused: 'None of your plans could be calculated.',
        basis: 'Counts only payouts you receive. With the payout that is still open at the end it is {inclusive}.',
        label: 'Expected per account per month',
        noSlot: 'No funded account',
        pending: 'Being calculated',
        ready: 'Average of {slots, plural, one {{slots, number} funded account} other {{slots, number} funded accounts}}{excluded, plural, =0 {} other { ({excluded, number} not calculated)}}',
    },
    followed: {
        basis: 'Followed means that your risk was within {step} of the risk you accepted. Less risk than that also counts as not followed.{unrecorded, plural, =0 {} one { {unrecorded, number} decision without the risk you took is not counted.} other { {unrecorded, number} decisions without the risk you took are not counted.}}',
        empty: 'No decisions yet',
        label: 'Advice followed',
        noActualRisk:
            '{count, select, 1 {1 decision} other {{count} decisions}} without the risk you really took',
        noRulebook: 'Needs your rulebook',
        pending: 'Waiting for your decisions',
        ready: '{n, select, 1 {{followed} of 1 decision} other {{followed} of {n} decisions}}',
    },
    funding: {
        detail: 'Not your own money. Evals: {amount} in {count, plural, one {{count, number} account} other {{count, number} accounts}}.',
        label: 'Total size of funded accounts',
    },
    net: {
        label: 'Net',
    },
    noSpend: 'No spend yet',
    payouts: {
        detail: '{count, plural, one {{count, number} payout} other {{count, number} payouts}}{gross, plural, =0 {} one {; {gross, number} counted gross} other {; {gross, number} counted gross}}',
        label: 'Payouts received',
    },
    realizedNet: {
        detail: 'Over {months, plural, one {{months, number} month} other {{months, number} months}}{error, select, none {} other {, ± {error}}}',
        empty: 'No funded month yet',
        label: 'Your own per account per month',
        ledgerOnly:
            '{count, plural, one {{count, number} account} other {{count, number} accounts}} without a plan not counted',
    },
    roi: {
        basis: 'You got back {multiple} what you spent. Per year that is {yearly}.',
        label: 'Return on spend',
    },
    sourceFailed: 'Your {sources} could not be loaded',
    spend: {
        label: 'Spend',
        refunds: 'After {amount} in refunds',
    },
    worstDay: {
        detail: '{date}, {breakdown}: {share} of your bankroll',
        label: 'Worst day',
        noBankroll: '{date}, {breakdown}',
        noComparison: 'Needs two balances of an account',
        noLoss: 'No account lost money',
        pending: 'Waiting for your balances',
        unmeasured:
            '{count, plural, one {{count, number} account} other {{count, number} accounts}} not compared',
    },
} as const;
