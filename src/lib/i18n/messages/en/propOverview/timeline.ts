export const propOverviewTimelineMessages = {
    cash: 'Cash',
    date: 'Date',
    emptyTitle: 'No fee, payout or event recorded yet',
    entry: 'Entry',
    hidden: 'Showing the newest {shown} entries; {count, plural, one {{count, number, ::group-off} older entry is} other {{count, number, ::group-off} older entries are}} not shown here.',
    info: 'Cash you received shows as positive and cash you spent as negative. A payout that is not paid moved no cash.',
    payoutGrossCounted: '{status} (no net amount, gross counted)',
    payoutNoCash: '{status} ({amount} gross, no cash received)',
} as const;
