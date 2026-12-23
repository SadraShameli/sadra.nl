import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';

interface LabelledRow<Row> {
    readonly original: Row;
}

export function labelColumn<Row>(
    { collator }: Pick<LocaleFormat, 'collator'>,
    labelOf: (row: Row) => string,
) {
    return {
        accessorFn: labelOf,
        sortFn: (first: LabelledRow<Row>, second: LabelledRow<Row>): number =>
            collator.compare(labelOf(first.original), labelOf(second.original)),
    };
}
