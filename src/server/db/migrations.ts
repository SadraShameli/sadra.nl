import type { NodePgDatabase } from 'drizzle-orm/node-postgres';

import { sql } from 'drizzle-orm';
import { DrizzleQueryError } from 'drizzle-orm/errors';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';
import { z } from 'zod';

const HISTORY_TABLE = 'drizzle.__drizzle_migrations';

const migrationSchema = z.object({ tag: z.string(), when: z.number() });
const journalSchema = z.object({ entries: z.array(migrationSchema) });

const historySchema = z.array(z.object({ created_at: z.coerce.number() }));

export type Migration = z.infer<typeof migrationSchema>;

export async function applyMigrations(
    database: NodePgDatabase,
    folder: string,
): Promise<readonly Migration[]> {
    const journalPath = path.join(folder, 'meta', '_journal.json');
    const journal = await readFile(journalPath, 'utf8');
    const { entries } = journalSchema.parse(JSON.parse(journal));
    const pending = pendingMigrations(entries, await appliedTimes(database));
    await migrate(database, { migrationsFolder: folder });
    const missing = pendingMigrations(entries, await appliedTimes(database));
    if (missing.length > 0) {
        throw new Error(`Not applied: ${namesOf(missing)}`);
    }
    return pending;
}

export function failureText(
    error: unknown,
    rawUrl: string | undefined,
): string {
    const lines = failureLines(error);
    return secretsOf(rawUrl).reduce(
        (text, secret) => text.replaceAll(secret, '[hidden]'),
        lines.join('\n'),
    );
}

export function namesOf(migrations: readonly Migration[]): string {
    return migrations.map(({ tag }) => tag).join(', ');
}

export function pendingMigrations(
    entries: readonly Migration[],
    applied: ReadonlySet<number>,
): readonly Migration[] {
    const pending = entries.filter(({ when }) => !applied.has(when));
    const newest = Math.max(0, ...applied);
    const skipped = pending.filter(({ when }) => when < newest);
    if (skipped.length > 0) {
        throw new Error(
            `Older than the newest applied migration, so drizzle would skip them: ${namesOf(skipped)}`,
        );
    }
    return pending;
}

async function appliedTimes(
    database: NodePgDatabase,
): Promise<ReadonlySet<number>> {
    const history = await database.execute(
        sql`select to_regclass(${HISTORY_TABLE}) is not null as "exists"`,
    );
    if (history.rows[0]?.exists !== true) return new Set();
    const { rows } = await database.execute(
        sql`select created_at from ${sql.raw(HISTORY_TABLE)}`,
    );
    return new Set(
        historySchema.parse(rows).map(({ created_at: when }) => when),
    );
}

function failureLines(error: unknown): string[] {
    if (error instanceof DrizzleQueryError) {
        return [
            ...failureLines(error.cause),
            `Statement: ${error.query.trim()}`,
        ];
    }
    if (error instanceof AggregateError) {
        return error.errors.flatMap((inner) => failureLines(inner));
    }
    if (!(error instanceof Error)) return [String(error)];
    if (!(error instanceof pg.DatabaseError)) return [error.message];
    const { code, constraint, detail, hint, message, table } = error;
    return [
        `${message} (${code ?? 'no code'})`,
        ...Object.entries({ constraint, detail, hint, table })
            .filter(([, value]) => value)
            .map(([name, value]) => `${name}: ${value}`),
    ];
}

function secretsOf(rawUrl: string | undefined): string[] {
    if (!rawUrl) return [];
    const url = URL.parse(rawUrl);
    const parts = url ? [url.password, url.hostname] : [];
    return [rawUrl, ...parts].filter((part) => part !== '');
}
