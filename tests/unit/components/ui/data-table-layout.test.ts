import { describe, expect, it } from 'vitest';

import {
    cardPartsOf,
    cellTextClassOf,
    isLongInCards,
    isNumberColumn,
} from '~/components/ui/data-table-layout';
import {
    DataTableAlign,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
    type DataTableColumnMeta,
} from '~/components/ui/data-table.features';

const LONG_NOTE =
    'Moved the stop up too fast and got tagged before the move went my way.';

function column(id: string, meta: DataTableColumnMeta = {}) {
    const columnDef: DataTableColumn<Record<string, string>> = {
        accessorKey: id,
        header: id,
        meta,
    };
    return { columnDef, id };
}

function doesWrap(meta: DataTableColumnMeta): boolean {
    return (
        cellTextClassOf(column('x', meta).columnDef, LONG_NOTE)?.includes(
            'whitespace-normal',
        ) === true
    );
}

describe('the parts of a phone card', () => {
    it('shows the name with the first three values and folds the rest', () => {
        const parts = cardPartsOf([
            column('id'),
            column('name', { isRowHeader: true }),
            column('date'),
            column('amount'),
            column('fee'),
            column('note'),
        ]);
        expect(parts.leadId).toBe('name');
        expect([...parts.detailIds]).toEqual(['fee', 'note']);
    });

    it('does not fold a single leftover value', () => {
        const parts = cardPartsOf(
            ['name', 'a', 'b', 'c', 'd'].map((id) => column(id)),
        );
        expect(parts.leadId).toBe('name');
        expect(parts.detailIds.size).toBe(0);
    });

    it('follows the priority a column gives', () => {
        const main = { cardPriority: DataTableCardPriority.Main };
        expect([
            ...cardPartsOf([
                column('name'),
                column('a'),
                column('b', main),
                column('actions', { isRowActions: true }),
            ]).detailIds,
        ]).toEqual(['a']);
        expect([
            ...cardPartsOf([
                column('name'),
                column('a', { cardPriority: DataTableCardPriority.Detail }),
                column('b'),
            ]).detailIds,
        ]).toEqual(['a']);
    });
});

describe('text in a table cell', () => {
    it('wraps a long text and never a number or a date', () => {
        expect(doesWrap({})).toBe(true);
        expect(doesWrap({ align: DataTableAlign.End })).toBe(false);
        expect(doesWrap({ kind: DataTableColumnKind.Number })).toBe(false);
        expect(doesWrap({ kind: DataTableColumnKind.Date })).toBe(false);
    });

    it('puts only a long text below its label on the phone', () => {
        const { columnDef } = column('note', { isLongText: true });
        expect(isLongInCards(columnDef, LONG_NOTE)).toBe(true);
        expect(isLongInCards(columnDef, 'No notes')).toBe(false);
        expect(isLongInCards(columnDef, undefined)).toBe(true);
        expect(
            isLongInCards(
                column('plan', { isLongText: false }).columnDef,
                LONG_NOTE,
            ),
        ).toBe(false);
    });

    it('treats a right aligned column as numbers, except the row menu', () => {
        expect(
            isNumberColumn(
                column('x', { align: DataTableAlign.End }).columnDef,
            ),
        ).toBe(true);
        expect(
            isNumberColumn(
                column('x', { align: DataTableAlign.End, isRowActions: true })
                    .columnDef,
            ),
        ).toBe(false);
    });
});
