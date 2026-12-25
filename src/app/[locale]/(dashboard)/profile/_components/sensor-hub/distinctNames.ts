interface NamedRow {
    readonly id: number;
    readonly name: string;
}

export function distinctNames<TRow extends NamedRow>(
    rows: readonly TRow[],
    numberOf: (row: TRow) => number,
): ReadonlyMap<number, string> {
    const uses = new Map<string, number>();
    for (const { name } of rows) uses.set(name, (uses.get(name) ?? 0) + 1);
    return new Map(
        rows.map((row) => [
            row.id,
            uses.get(row.name) === 1
                ? row.name
                : `${row.name} (#${numberOf(row)})`,
        ]),
    );
}
