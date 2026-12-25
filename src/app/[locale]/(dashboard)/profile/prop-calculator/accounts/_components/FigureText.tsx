import { type RowData } from '@tanstack/react-table';
import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import { MissingValue } from '~/components/MissingValue';
import {
    type DataTableAlign,
    type DataTableCardPriority,
    type DataTableColumn,
} from '~/components/ui/data-table';
import { SkeletonText } from '~/components/ui/skeleton';

import { hasFigure, isMissingFigure, isPendingFigure } from './figureValues';

export interface FigureColumn<Row extends RowData> {
    readonly align?: DataTableAlign;
    readonly cardPriority?: DataTableCardPriority;
    readonly className?: string;
    readonly header: string;
    readonly id: string;
    readonly isRowHeader?: boolean;
    readonly missingReason?: ((row: Row) => string) | string;
    readonly reasonOf?: (row: Row) => ReactNode;
    readonly sortValueOf?: (row: Row) => null | number | string | undefined;
    readonly textOf: (row: Row) => string;
}

export function ComputingFigure() {
    const t = useTranslations('common.status');
    return (
        <span>
            <SkeletonText className="w-[8em]" />
            <span className="sr-only">{t('computing')}</span>
        </span>
    );
}

export function figureColumns<Row extends RowData>(
    columns: readonly FigureColumn<Row>[],
    rows: readonly Row[],
    { isLoading = false }: { readonly isLoading?: boolean } = {},
): DataTableColumn<Row>[] {
    return columns
        .filter(
            (column) =>
                isLoading ||
                rows.some(
                    (row) =>
                        hasFigure(column.textOf(row)) ||
                        (column.reasonOf?.(row) ?? null) !== null,
                ),
        )
        .map((column) => ({
            cell: ({ row }) => (
                <FigureText
                    className={column.className}
                    reason={
                        column.reasonOf?.(row.original) ??
                        missingReasonOf(column, row.original)
                    }
                    text={column.textOf(row.original)}
                />
            ),
            ...(column.sortValueOf !== undefined && {
                accessorFn: column.sortValueOf,
            }),
            header: column.header,
            id: column.id,
            meta: {
                align: column.align,
                ...(column.cardPriority !== undefined && {
                    cardPriority: column.cardPriority,
                }),
                isRowHeader: column.isRowHeader,
            },
        }));
}

export function FigureText({
    className,
    reason,
    text,
}: {
    readonly className?: string;
    readonly reason?: ReactNode;
    readonly text: string;
}) {
    if (isMissingFigure(text)) return <MissingValue reason={reason} />;
    if (isPendingFigure(text)) return <ComputingFigure />;
    return text === '' ? null : <span className={className}>{text}</span>;
}

function missingReasonOf<Row extends RowData>(
    { missingReason }: FigureColumn<Row>,
    row: Row,
): string | undefined {
    return typeof missingReason === 'function'
        ? missingReason(row)
        : missingReason;
}
