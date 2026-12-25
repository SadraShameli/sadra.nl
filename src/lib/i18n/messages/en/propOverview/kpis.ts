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
        label: 'Expected per account per month',
        noSlot: 'No funded account',
        pending: 'Being calculated',
        ready: 'Average of {slots, plural, one {{slots, number} funded account} other {{slots, number} funded accounts}}{excluded, plural, =0 {} one { ({excluded, number} not calculated)} other { ({excluded, number} not calculated)}}; {inclusive} with the last open payout',
    },
    followed: {
        basis: 'Compared with the risk you accepted. Less risk than that also counts as not followed.',
        empty: 'No decisions yet',
        label: 'Advice followed',
        noActualRisk:
            '{count, select, 1 {1 decision} other {{count} decisions}} without the risk you really took',
        noRulebook: 'Needs your rulebook',
        pending: 'Waiting for your decisions',
        ready: '{n, select, 1 {1 decision} other {{n} decisions}}, within {step} of the advice{unrecorded, plural, =0 {} other {; {unrecorded, number} not filled in}}',
    },
    funding: {
        detail: 'Not your own money. Evals: {amount} in {count, plural, one {{count, number} account} other {{count, number} accounts}}.',
        label: 'Total account size',
    },
    multiple: {
        detail: 'Payouts received divided by spend',
        label: 'Return',
    },
    net: {
        detail: 'Payouts received minus spend',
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
