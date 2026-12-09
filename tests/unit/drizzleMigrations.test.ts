import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const MIGRATIONS_DIRECTORY = path.join(process.cwd(), 'drizzle');
const STATEMENT_BREAK = '--> statement-breakpoint';
const ADDED_COLUMN = /\bADD COLUMN\b/i;
const NOT_NULL = /\bNOT NULL\b/i;
const DEFAULT_VALUE = /\bDEFAULT\b/i;

function migrationStatements(): { file: string; statement: string }[] {
    return readdirSync(MIGRATIONS_DIRECTORY)
        .filter((file) => file.endsWith('.sql'))
        .flatMap((file) =>
            readFileSync(path.join(MIGRATIONS_DIRECTORY, file), 'utf8')
                .split(STATEMENT_BREAK)
                .map((statement) => ({ file, statement: statement.trim() })),
        );
}

describe('drizzle migrations', () => {
    it('add no required column without a default, so they apply to tables that hold rows', () => {
        const unsafe = migrationStatements().filter(
            ({ statement }) =>
                ADDED_COLUMN.test(statement) &&
                NOT_NULL.test(statement) &&
                !DEFAULT_VALUE.test(statement),
        );

        expect(unsafe).toEqual([]);
    });
});
