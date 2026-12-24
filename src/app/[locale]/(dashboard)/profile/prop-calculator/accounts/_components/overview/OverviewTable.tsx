import { type RowData } from '@tanstack/react-table';
import { type ComponentProps } from 'react';

import { DataTable } from '~/components/ui/data-table';

const PENDING_ROWS = 3;

export function OverviewTable<Row extends RowData>({
    skeletonRows = PENDING_ROWS,
    ...properties
}: ComponentProps<typeof DataTable<Row>>) {
    return <DataTable<Row> skeletonRows={skeletonRows} {...properties} />;
}
