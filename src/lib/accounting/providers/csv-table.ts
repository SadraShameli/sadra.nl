import Papa from 'papaparse';

const BYTE_ORDER_MARK = String.fromCodePoint(0xfe_ff);

export type CsvRow = Record<string, string>;

export const CsvTable = {
    parse(
        content: string,
        label: string,
        requiredColumns: readonly string[],
    ): CsvRow[] {
        const parsed = Papa.parse<CsvRow>(
            content.replaceAll(BYTE_ORDER_MARK, ''),
            { header: true, skipEmptyLines: true },
        );
        const fields = parsed.meta.fields ?? [];
        if (fields.length === 0) return [];
        for (const column of requiredColumns) {
            if (!fields.includes(column)) {
                throw new Error(
                    `${label} CSV is missing expected column "${column}"`,
                );
            }
        }
        return parsed.data;
    },
};
