import { DATA_TABLE_PAGE_SIZE } from '~/components/ui/data-table-page-size';

const NEWEST_FIRST = {
    offset: 0,
    sortBy: 'createdAt',
    sortDir: 'desc',
} as const;

export const INITIAL_RUN_LIST = {
    ...NEWEST_FIRST,
    limit: DATA_TABLE_PAGE_SIZE,
} as const;

export const RECENT_RUN_LIST = { ...NEWEST_FIRST, limit: 5 } as const;
