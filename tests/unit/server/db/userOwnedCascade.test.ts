import { is } from 'drizzle-orm';
import { getTableConfig, PgTable } from 'drizzle-orm/pg-core';
import { describe, expect, it } from 'vitest';

import { databaseSchema } from '~/server/db/databaseSchema';
import { user } from '~/server/db/schemas/auth';

const OWNER_COLUMNS: ReadonlySet<string> = new Set(['owner_id', 'user_id']);

const tables: PgTable[] = [];
for (const value of Object.values(databaseSchema)) {
    if (value !== user && is(value, PgTable)) tables.push(value);
}

function deletedWithTheUser(): ReadonlySet<PgTable> {
    const deleted = new Set<PgTable>([user]);
    const isReached = (table: PgTable) =>
        getTableConfig(table).foreignKeys.some(
            (key) =>
                key.onDelete === 'cascade' &&
                deleted.has(key.reference().foreignTable),
        );
    let size = 0;
    while (size !== deleted.size) {
        size = deleted.size;
        for (const table of tables) if (isReached(table)) deleted.add(table);
    }
    return deleted;
}

function isRemovedByTheUserKey(table: PgTable): boolean {
    return getTableConfig(table).foreignKeys.some(
        (key) =>
            key.onDelete === 'cascade' &&
            key.reference().foreignTable === user &&
            key.reference().columns.every((column) => column.notNull),
    );
}

function keysThatBlockDeletion(): string[] {
    const deleted = deletedWithTheUser();
    return tables.flatMap((table) => {
        const config = getTableConfig(table);
        return config.foreignKeys
            .filter((key) => deleted.has(key.reference().foreignTable))
            .filter((key) => {
                if (key.onDelete === 'cascade' || key.onDelete === 'set null') {
                    return false;
                }
                return key.onDelete === 'restrict'
                    ? true
                    : !isRemovedByTheUserKey(table);
            })
            .map((key) => `${config.name}: ${key.getName()}`);
    });
}

function ownerColumnsWithoutCascade(): string[] {
    return tables.flatMap((table) => {
        const config = getTableConfig(table);
        const cascading = new Set(
            config.foreignKeys
                .filter(
                    (foreignKey) =>
                        foreignKey.reference().foreignTable === user &&
                        foreignKey.onDelete === 'cascade',
                )
                .flatMap((foreignKey) =>
                    foreignKey.reference().columns.map((column) => column.name),
                ),
        );
        return config.columns
            .filter(
                (column) =>
                    OWNER_COLUMNS.has(column.name) &&
                    !cascading.has(column.name),
            )
            .map((column) => `${config.name}.${column.name}`);
    });
}

describe('user-owned rows', () => {
    it('cascade from the user so deleting an account removes all of its data', () => {
        expect(ownerColumnsWithoutCascade()).toEqual([]);
    });

    it('never refuse the delete, whatever order the keys are checked in', () => {
        expect(keysThatBlockDeletion()).toEqual([]);
    });
});
