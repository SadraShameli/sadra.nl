import { type RowData } from '@tanstack/react-table';
import { useTranslations } from 'next-intl';

import {
    DataTableFacetSelect,
    type DataTableFacetSelectProperties,
} from '~/components/ui/data-table-facet-select';

import { useDirectionLabel } from './DirectionBadge';

export function DirectionFacet<TData extends RowData>({
    column,
}: Pick<DataTableFacetSelectProperties<TData>, 'column'>) {
    const t = useTranslations('accounting.bookings.direction');
    const directionLabel = useDirectionLabel();
    return (
        <DataTableFacetSelect
            column={column}
            format={directionLabel}
            label={t('label')}
            placeholder={t('all')}
        />
    );
}
