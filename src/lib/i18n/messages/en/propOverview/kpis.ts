export const propOverviewKpisMessages = {
    averagePayout: {
        empty: 'No paid payout yet',
        label: 'Average payout',
    },
    cashNote: {
        futureDatedRows:
            '{count, plural, one {{count, number} fee or paid payout row is} other {{count, number} fee or paid payout rows are}} dated after today and {count, plural, one {is} other {are}} left out of the as-of cash.',
    },
    expectedNet: {
        allRefused:
            'Every plan you hold with an active funded slot was refused by the engine; the refusals are listed in the expected net card.',
        label: 'Expected net per slot per month',
        noSlot: 'No active funded slot',
        pending:
            'Modeled monthly net per slot under {rule}: pending the engine cards',
        ready: 'Under {rule}, credit-free (credit-inclusive {inclusive}), weighted over {slots, plural, one {{slots, number} active funded slot} other {{slots, number} active funded slots}}{excluded, plural, =0 {} one { ({excluded, number} active funded slot not counted because the engine refused its plan)} other { ({excluded, number} active funded slots not counted because the engine refused their plans)}}; fresh start, {trials}',
    },
    followed: {
        basis: 'Measured against the accepted risk, not the documented rung: an accepted risk above the rung that was then traded counts as followed, and trading less than the accepted risk by more than the step counts as not followed.',
        empty: 'No sizing decision recorded yet',
        label: 'Followed recommendations',
        noActualRisk:
            'No decision has an actual risk entered yet ({count} recorded without one)',
        noRulebook: 'Your rulebook is needed to read the rounding step',
        pending: 'Pending your sizing decisions',
        ready: 'n = {n}; the actual risk within {step} of the accepted risk ({reason}){unrecorded, plural, =0 {} other {; {unrecorded, number} without an actual risk entered, not counted}}',
    },
    funding: {
        detail: 'Information only: nominal account size, not money you hold. Evals in progress: {amount} across {count, plural, one {{count, number} account} other {{count, number} accounts}}.',
        label: 'Total nominal funding',
    },
    multiple: {
        detail: 'Payouts received divided by spend',
        label: 'Payout multiple',
    },
    net: {
        detail: 'Payouts received minus spend',
        label: 'Net',
    },
    noSpend: 'No spend recorded yet',
    payouts: {
        detail: '{count, plural, one {{count, number} paid payout} other {{count, number} paid payouts}}{gross, plural, =0 {} one {; {gross, number} has no net amount, so its gross is counted} other {; {gross, number} have no net amount, so their gross is counted}}',
        label: 'Payouts received',
    },
    realizedNet: {
        detail: 'Pooled over {months, plural, one {{months, number} month} other {{months, number} months}} and {slotMonths} funded slot-months{error, select, none {} other {, SE {error}}}',
        empty: 'No funded slot-month yet',
        label: 'Realized net per slot per month',
        ledgerOnly:
            '{count, plural, one {{count, number} ledger-only account} other {{count, number} ledger-only accounts}} not counted',
    },
    sourceFailed: 'Your {sources} could not be loaded',
    spend: {
        label: 'Spend',
        refunds: 'After {amount} in refunds',
    },
    worstDay: {
        detail: 'On {date}, {breakdown}: {share} of your available bankroll',
        label: 'Worst day loss',
        noBankroll:
            'On {date}, {breakdown}; no available bankroll to compare it with',
        noComparison:
            'No active account could be compared with a previous snapshot yet',
        noLoss: 'No loss measured on any account since its previous snapshot',
        pending: 'Pending your accounts and snapshots',
        unmeasured:
            '{count, plural, one {{count, number} account} other {{count, number} accounts}} not compared (no previous snapshot, more than one trading day apart, a funded reset, a stage change or not modeled)',
    },
} as const;
