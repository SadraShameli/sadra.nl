export const propOverviewTiltMessages = {
    costWithUnpriced: '{cost}, {unpriced} without an amount',
    dropped:
        '{count, plural, one {{count, number} violation has} other {{count, number} violations have}} no account and {count, plural, one {is} other {are}} not counted.',
    emptyTitle: 'No months yet',
    failed: 'Not calculated: your {sources} could not be loaded.',
    netCash: 'Net',
    netWithout: 'Net without violations',
    pending: 'Appears once your violations are loaded.',
    unpriced:
        '{count, plural, one {{count, number} violation has} other {{count, number} violations have}} no amount and {count, plural, one {is} other {are}} not counted.',
    violationCost: 'Cost of violations',
} as const;
