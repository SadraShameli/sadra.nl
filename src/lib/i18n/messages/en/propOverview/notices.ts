export const propOverviewNoticesMessages = {
    corruptTags:
        '{count, plural, one {{count, number} account has} other {{count, number} accounts have}} saved tags that cannot be read ({accounts}), so they show as none; {count, plural, one {saving the account} other {saving each account}} with at least one tag replaces them.',
    eventWindow:
        'Account events are loaded for the last {years} years only; older events are not in the funnel, outcomes, slot months or timeline.',
    ledgerOnly:
        '{count, plural, one {{count, number} account is} other {{count, number} accounts are}} ledger only ({accounts}); the engine does not model {count, plural, one {its plan, so its} other {their plans, so their}} fees and payouts count in the cash totals, the firm tables and the funnel, but not in realized net per slot or the per-plan cards (cost per plan, outcomes, replacement and plan caps).',
    readIssues:
        '{count, plural, one {{count, number} account has} other {{count, number} accounts have}} saved caps and limits that cannot be read ({accounts}), so {count, plural, one {it is read-only and gets} other {they are read-only and get}} no sizing advice until the stored data is repaired.',
    rejectedEvents:
        '{count, plural, one {{count, number} recorded event was rejected by the account lifecycle and is} other {{count, number} recorded events were rejected by the account lifecycle and are}} left out of the funnel, outcomes and slot months.',
    timelineMismatch:
        '{count, plural, one {{count, number} account has recorded events that do not replay to its} other {{count, number} accounts have recorded events that do not replay to their}} stored stage and status ({accounts}); {count, plural, one {its} other {their}} funnel, outcomes and slot months follow the recorded events.',
    unallocatedNet:
        '{amount} net in {count, plural, one {{count, number} month} other {{count, number} months}} with no active funded slot is left out of realized net per slot.',
    undatedPayouts:
        '{count, plural, one {{count, number} paid payout has no paid date; it is} other {{count, number} paid payouts have no paid date; they are}} left out of the as-of cash totals and of every month, while the firm and plan tables still count {count, plural, one {it} other {them}}.',
    unmatchedRows:
        '{count, plural, one {{count, number} row belongs to no listed account and is} other {{count, number} rows belong to no listed account and are}} left out.',
    unmeasuredSlots:
        '{count, plural, one {{count, number} funded account has no known funded date, so its} other {{count, number} funded accounts have no known funded date, so their}} net of {amount} is left out of realized net per slot.',
    unresolved:
        '{count, plural, one {{count, number} account has} other {{count, number} accounts have}} a plan that is no longer modeled ({accounts}); {count, plural, one {its} other {their}} fees and payouts count in the cash totals but not in realized net per slot or the per-plan cards.',
} as const;
