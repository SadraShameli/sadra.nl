export enum StatStripTier {
    Card = 'card',
    Page = 'page',
    Phone = 'phone',
    Wide = 'wide',
}

export type StatStripColumns = Readonly<Record<StatStripTier, number>>;

const MOST_COLUMNS: StatStripColumns = {
    [StatStripTier.Card]: 3,
    [StatStripTier.Page]: 4,
    [StatStripTier.Phone]: 2,
    [StatStripTier.Wide]: 6,
};

const PHONE_ROW_OF_THREE = 3;

export function statStripColumns(
    count: number,
    isStackedOnPhone = false,
): StatStripColumns {
    return {
        [StatStripTier.Card]: columnsWithin(count, StatStripTier.Card),
        [StatStripTier.Page]: columnsWithin(count, StatStripTier.Page),
        [StatStripTier.Phone]: phoneColumns(count, isStackedOnPhone),
        [StatStripTier.Wide]: columnsWithin(count, StatStripTier.Wide),
    };
}

function columnsWithin(count: number, tier: StatStripTier): number {
    const most = MOST_COLUMNS[tier];
    if (count <= most) return Math.max(count, 1);
    const fitting = Array.from(
        { length: most - 1 },
        (_, index) => most - index,
    ).filter((columns) => count % columns !== 1);
    const [first, ...others] = fitting;
    if (first === undefined) return 1;
    return others.reduce(
        (best, columns) =>
            emptyPlaces(count, columns) < emptyPlaces(count, best)
                ? columns
                : best,
        first,
    );
}

function emptyPlaces(count: number, columns: number): number {
    return (columns - (count % columns)) % columns;
}

function phoneColumns(count: number, isStackedOnPhone: boolean): number {
    if (isStackedOnPhone) return 1;
    return count === PHONE_ROW_OF_THREE
        ? PHONE_ROW_OF_THREE
        : columnsWithin(count, StatStripTier.Phone);
}
