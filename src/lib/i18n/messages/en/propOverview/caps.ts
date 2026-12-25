export const propOverviewCapsMessages = {
    cap: 'Allowed',
    capScope: 'Counts for',
    disclosure: {
        perPlan:
            'Counted per plan. A firm can also have one limit for all plans together.',
        pooledPartial:
            'Not every firm says how it counts accounts, so it can allow fewer than shown.',
        pooledVerified: 'Counted the way each firm says it does.',
        verifiedElsewhere:
            'Counted per plan. Limits for a whole firm are in the card below.',
    },
    emptyTitle: 'No funded accounts yet',
    household:
        '{firms} {count, plural, one {counts} other {count}} all accounts in one home together. Accounts of others in your home are not shown here.',
    ledgerOnly:
        '{count, plural, one {{count, number} account without a plan is} other {{count, number} accounts without a plan are}} not counted here. Check the limit of the firm for {count, plural, one {it} other {them}} yourself.',
    overCap: '{count} too many',
    planCap: 'Allowed per plan',
    poolCounting:
        'Funded accounts that are active or suspended count. Live, ended and archived accounts do not.',
    poolFreeSlots: 'Still allowed',
    scope: {
        'cap-scope-unverified': 'Not known',
        'per-plan': 'Each plan',
        'shared-pool': 'All plans together',
    },
    suspended:
        '{count, plural, one {{count, number} suspended account counts} other {{count, number} suspended accounts count}} too',
    unverified: 'Not known',
    unverifiedFirm: '{firm}: not known how accounts are counted',
    unverifiedFirmsLabel: 'Firms that do not say how they count',
} as const;
