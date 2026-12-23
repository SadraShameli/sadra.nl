import Papa from 'papaparse';
import { z } from 'zod';

import { type TradeTurn } from './EdgeCut';

export enum TradeCostBasis {
    Alternative = 'alternative',
    Measured = 'measured',
}

export interface ReplayTrade {
    readonly bestOpenR: number;
    readonly costAltR: null | number;
    readonly costR: number;
    readonly entryTime: number;
    readonly exitTime: number;
    readonly instrument: null | string;
    readonly resultR: number;
    readonly stopLossR: number;
    readonly stopPoints: number;
    readonly strategy: string;
    readonly turn?: TradeTurn;
    readonly worstOpenR: number;
}

export class TradeFileError extends Error {}

export const TRADE_FILE_REQUIRED_COLUMNS = [
    'strategy',
    'entry_time',
    'exit_time',
    'result_r',
    'worst_open_r',
    'best_open_r',
    'stop_points',
    'cost_r',
] as const;

export const TRADE_FILE_OPTIONAL_COLUMNS = [
    'side',
    'instrument',
    'half',
    'cost_alt_r',
] as const;

const MAX_LISTED_ISSUES = 5;
const R_ROUNDING_TOLERANCE = 1e-4;

const numberCell = z.string().trim().min(1).pipe(z.coerce.number());

const timeCell = z.iso
    .datetime({ offset: true })
    .transform((text) => Date.parse(text));

const rowSchema = z
    .object({
        best_open_r: numberCell,
        cost_alt_r: numberCell.pipe(z.number().nonnegative()).optional(),
        cost_r: numberCell.pipe(z.number().nonnegative()),
        entry_time: timeCell,
        exit_time: timeCell,
        instrument: z.string().trim().min(1).optional(),
        result_r: numberCell,
        stop_points: numberCell.pipe(z.number().positive()),
        strategy: z.string().trim().min(1),
        worst_open_r: numberCell,
    })
    .superRefine((row, context) => {
        if (row.exit_time < row.entry_time) {
            context.addIssue({
                code: 'custom',
                message: 'exit_time is before entry_time',
            });
        }
        if (row.worst_open_r > row.result_r + R_ROUNDING_TOLERANCE) {
            context.addIssue({
                code: 'custom',
                message: 'worst_open_r is above result_r',
            });
        }
        if (row.best_open_r < row.result_r - R_ROUNDING_TOLERANCE) {
            context.addIssue({
                code: 'custom',
                message: 'best_open_r is below result_r',
            });
        }
    })
    .transform((row): ReplayTrade => ({
        bestOpenR: Math.max(row.best_open_r, row.result_r),
        costAltR: row.cost_alt_r ?? null,
        costR: row.cost_r,
        entryTime: row.entry_time,
        exitTime: row.exit_time,
        instrument: row.instrument ?? null,
        resultR: row.result_r,
        stopLossR: 1 + row.cost_r,
        stopPoints: row.stop_points,
        strategy: row.strategy,
        worstOpenR: Math.min(row.worst_open_r, row.result_r),
    }));

export function parseTradeFile(text: string, source: string): ReplayTrade[] {
    const parsed = Papa.parse<Record<string, string>>(text, {
        header: true,
        skipEmptyLines: true,
    });
    assertColumns(parsed.meta.fields ?? [], source);
    const issues = parsed.errors.map(
        (error) => `row ${(error.row ?? 0) + 2}: ${error.message}`,
    );
    const trades: ReplayTrade[] = [];
    for (const [index, row] of parsed.data.entries()) {
        const checked = rowSchema.safeParse(row);
        if (checked.success) {
            trades.push(checked.data);
            continue;
        }
        for (const issue of checked.error.issues) {
            const column = issue.path.join('.');
            issues.push(
                `row ${index + 2}: ${column === '' ? '' : `${column}: `}${issue.message}`,
            );
        }
    }
    if (issues.length > 0) {
        const rest = issues.length - MAX_LISTED_ISSUES;
        throw new TradeFileError(
            `${source}: ${issues.slice(0, MAX_LISTED_ISSUES).join('; ')}${rest > 0 ? `; and ${rest} more` : ''}`,
        );
    }
    if (trades.length === 0) {
        throw new TradeFileError(`${source}: the trade file has no trades`);
    }
    return trades.toSorted((a, b) => a.entryTime - b.entryTime);
}

function assertColumns(columns: readonly string[], source: string): void {
    const known = new Set<string>([
        ...TRADE_FILE_OPTIONAL_COLUMNS,
        ...TRADE_FILE_REQUIRED_COLUMNS,
    ]);
    const missing = TRADE_FILE_REQUIRED_COLUMNS.filter(
        (column) => !columns.includes(column),
    );
    if (missing.length > 0) {
        throw new TradeFileError(
            `${source}: missing column(s) ${missing.join(', ')}`,
        );
    }
    const unknown = columns.filter((column) => !known.has(column));
    if (unknown.length > 0) {
        throw new TradeFileError(
            `${source}: unknown column(s) ${unknown.join(', ')}`,
        );
    }
}
