'use client';

import { Download } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { DataTable, DataTableKind } from '~/components/ui/data-table';
import { OptionalMark } from '~/components/ui/field';
import { useText } from '~/lib/i18n/useText';
import {
    type AccountCsvColumn,
    type SnapshotCsvColumn,
} from '~/lib/prop-accounts/csv';
import { MAX_IMPORT_ROWS } from '~/lib/schemas/propAccounts';

import { type ImportKind } from './importKind';

enum ColumnsColumn {
    Fill = 'fill',
    Name = 'name',
}

export function ColumnsCard<
    Column extends AccountCsvColumn | SnapshotCsvColumn,
>({
    columns,
    describeColumn,
    example,
    kind,
    reference,
    required,
    titleOf,
}: {
    readonly columns: readonly Column[];
    readonly describeColumn: (column: Column) => string;
    readonly example: string;
    readonly kind: ImportKind;
    readonly reference?: ReactNode;
    readonly required: readonly Column[];
    readonly titleOf: (column: Column) => string;
}) {
    const { t } = useText('propAccountPages.import');
    const [areAllShown, setAreAllShown] = useState(false);
    const optionalCount = columns.length - required.length;
    return (
        <ToolPanel
            actions={
                <>
                    {reference}
                    <Button asChild size="sm" variant="outline">
                        <a
                            download={t(`columns.exampleFile.${kind}`)}
                            href={`data:text/csv;charset=utf-8,${encodeURIComponent(example)}`}
                        >
                            <Download />
                            {t('columns.example')}
                        </a>
                    </Button>
                </>
            }
            contentClassName="gap-4"
            description={t('columns.description', {
                rows: String(MAX_IMPORT_ROWS),
            })}
            title={t('columns.title')}
        >
            <DataTable
                columns={[
                    {
                        cell: ({ row: { original } }) => (
                            <>
                                {original.column}
                                {!required.includes(original.column) && (
                                    <>
                                        {' '}
                                        <OptionalMark />
                                    </>
                                )}
                            </>
                        ),
                        header: t('columns.name'),
                        id: ColumnsColumn.Name,
                        meta: { isRowHeader: true },
                    },
                    {
                        cell: ({ row: { original } }) => (
                            <span className="text-ink-muted">
                                <span className="text-ink">
                                    {titleOf(original.column)}.
                                </span>{' '}
                                {describeColumn(original.column)}
                            </span>
                        ),
                        header: () => t('columns.fill'),
                        id: ColumnsColumn.Fill,
                        meta: { isLongText: true },
                    },
                ]}
                data={(areAllShown ? columns : required).map((column) => ({
                    column,
                }))}
                kind={DataTableKind.Sequence}
                rowId={({ column }) => column}
            />
            <Button
                aria-expanded={areAllShown}
                className="self-start"
                onClick={() => {
                    setAreAllShown(!areAllShown);
                }}
                size="sm"
                type="button"
                variant="outline"
            >
                {areAllShown
                    ? t('columns.hideOptional')
                    : t('columns.showOptional', { count: optionalCount })}
            </Button>
        </ToolPanel>
    );
}
