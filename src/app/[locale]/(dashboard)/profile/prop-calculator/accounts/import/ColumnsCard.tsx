'use client';

import { Download } from 'lucide-react';
import { useState } from 'react';

import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { OptionalMark } from '~/components/ui/field';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '~/components/ui/table';
import { useText } from '~/lib/i18n/useText';
import { MAX_IMPORT_ROWS } from '~/lib/schemas/propAccounts';

import { type ImportKind } from './importKind';

export function ColumnsCard<Column extends string>({
    columns,
    describeColumn,
    example,
    kind,
    required,
}: {
    readonly columns: readonly Column[];
    readonly describeColumn: (column: Column) => string;
    readonly example: string;
    readonly kind: ImportKind;
    readonly required: readonly Column[];
}) {
    const { t } = useText('propAccountPages.import');
    const [areAllShown, setAreAllShown] = useState(false);
    const optionalCount = columns.length - required.length;
    return (
        <ToolPanel
            actions={
                <Button asChild size="sm" variant="outline">
                    <a
                        download={t(`columns.exampleFile.${kind}`)}
                        href={`data:text/csv;charset=utf-8,${encodeURIComponent(example)}`}
                    >
                        <Download />
                        {t('columns.example')}
                    </a>
                </Button>
            }
            contentClassName="gap-4"
            description={t('columns.description', {
                rows: String(MAX_IMPORT_ROWS),
            })}
            title={t('columns.title')}
        >
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t('columns.name')}</TableHead>
                        <TableHead>{t('columns.fill')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {(areAllShown ? columns : required).map((column) => (
                        <TableRow key={column}>
                            <TableCell className="align-top font-medium">
                                <span className="flex flex-wrap items-baseline gap-x-1.5">
                                    {column}
                                    {!required.includes(column) && (
                                        <OptionalMark />
                                    )}
                                </span>
                            </TableCell>
                            <TableCell className="align-top whitespace-normal text-ink-muted">
                                {describeColumn(column)}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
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
