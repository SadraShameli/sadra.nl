export const propOverviewCapsMessages = {
    cap: 'Cap',
    capScope: 'Cap scope',
    disclosure: {
        perPlan:
            'Caps are counted per plan. Firm-wide pooled caps are not modeled yet, so a firm can stop you sooner than these free slots suggest.',
        pooledPartial:
            'Pools are modeled only for firms whose policy a source confirms. A firm listed as cap scope unverified falls back to the per-plan cap, so it can stop you sooner than these free slots suggest.',
        pooledVerified:
            "Pools come from each firm's own verified policy; a plan outside any pool is counted per plan.",
        verifiedElsewhere:
            'Caps are counted per plan. Firm-wide pools of firms with a verified source are shown in the pooled caps card, which can show fewer free slots than these.',
    },
    emptyTitle: 'No plan in use yet',
    household:
        "{firms} {count, plural, one {counts} other {count, number}} a household's accounts together; accounts held by others in your household are not in these figures.",
    ledgerOnly:
        "{count, plural, one {{count, number} ledger-only account is} other {{count, number} ledger-only accounts are}} not counted here; check {count, plural, one {it} other {them}} against the firm's own account cap yourself.",
    overCap: 'Over the cap by {count}',
    planCap: 'Plan cap',
    poolCounting:
        'Active and suspended funded accounts count toward a cap; accounts that moved live, ended or archived accounts and accounts held by others in a household do not.',
    poolFreeSlots: 'Pool free slots',
    scope: {
        'cap-scope-unverified': 'Cap scope unverified',
        'per-plan': 'Per plan',
        'shared-pool': 'Shared pool',
    },
    suspended:
        '{count, plural, one {{count, number} suspended account counts} other {{count, number} suspended accounts count}} toward the cap',
    unverified: 'Unverified',
    unverifiedFirm: '{firm}: cap scope unverified',
    unverifiedFirmsLabel: 'Firms with an unverified cap scope',
} as const;
