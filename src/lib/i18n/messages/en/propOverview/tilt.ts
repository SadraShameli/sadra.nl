export const propOverviewTiltMessages = {
    dropped:
        '{count, plural, one {{count, number} recorded violation belongs to no listed account and is} other {{count, number} recorded violations belong to no listed account and are}} not in this split.',
    emptyTitle: 'No months with net cash yet',
    failed: 'Tilt vs variance could not be split because your {sources} could not be loaded.',
    netCash: 'Net cash',
    netWithout: 'Net without violations',
    pending:
        'Tilt vs variance is not shown yet because your rule violations are still loading.',
    violationCost: 'Violation cost',
} as const;
