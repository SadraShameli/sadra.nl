import { DATA_TABLE_PAGE_SIZE } from '~/components/ui/data-table-page-size';

export const INITIAL_RUN_LIST = {
    limit: DATA_TABLE_PAGE_SIZE,
    offset: 0,
    sortBy: 'createdAt',
    sortDir: 'desc',
} as const;
