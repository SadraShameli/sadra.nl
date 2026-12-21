import { drizzle } from 'drizzle-orm/pg-proxy';
import { describe, expect, it, vi } from 'vitest';

import { ResumeLocale } from '~/lib/schemas/resume';
import { resumeCoverLetter, resumeCv } from '~/server/db';
import {
    seedForRootOwners,
    seedTranslations,
} from '~/server/db/seeds/resume/rootOwners';

const query = vi.hoisted(() =>
    vi.fn<
        (
            sql: string,
            params: unknown[],
            method: 'all' | 'execute',
        ) => Promise<{ rows: string[][] }>
    >(),
);

vi.mock('~/server/db', async () => {
    const { databaseSchema } = await import('~/server/db/databaseSchema');
    return { ...databaseSchema, db: drizzle(query) };
});

const ROOT_OWNER_ID = 'root-owner';
const STORED_GROUP_ID = '0f1e2d3c-4b5a-4968-8776-655443322110';
const ENGLISH = { locale: ResumeLocale.English, title: 'Backend roles' };
const DUTCH = { locale: ResumeLocale.Dutch, title: 'Backendfuncties' };

function respondWith(rows: string[][]) {
    query.mockReset();
    query.mockImplementation((sql) => {
        expect(sql).toMatch(/"user_id" = \$1 and/);
        return Promise.resolve({ rows });
    });
}

describe('seedTranslations', () => {
    it.each([resumeCv, resumeCoverLetter])(
        'adds a missing language to the group its stored sibling is in, for %o',
        async (table) => {
            respondWith([[ENGLISH.locale, ENGLISH.title, STORED_GROUP_ID]]);
            const insert = vi.fn<
                (version: typeof ENGLISH, groupId: string) => Promise<void>
            >(() => Promise.resolve());

            await seedTranslations(
                table,
                ROOT_OWNER_ID,
                [ENGLISH, DUTCH],
                insert,
            );

            expect(query.mock.calls[0]?.[1]).toEqual([
                ROOT_OWNER_ID,
                ENGLISH.title,
                ENGLISH.locale,
                DUTCH.title,
                DUTCH.locale,
            ]);
            expect(insert.mock.calls).toEqual([[DUTCH, STORED_GROUP_ID]]);
        },
    );

    it('puts every language of a new document in one new group', async () => {
        respondWith([]);
        const insert = vi.fn<
            (version: typeof ENGLISH, groupId: string) => Promise<void>
        >(() => Promise.resolve());

        await seedTranslations(
            resumeCv,
            ROOT_OWNER_ID,
            [ENGLISH, DUTCH],
            insert,
        );

        const groups = insert.mock.calls.map(([, groupId]) => groupId);
        expect(insert.mock.calls.map(([version]) => version)).toEqual([
            ENGLISH,
            DUTCH,
        ]);
        expect(new Set(groups).size).toBe(1);
        expect(groups[0]).toMatch(/^[\da-f-]{36}$/);
    });

    it('leaves a language alone once the group has it, even under a renamed title', async () => {
        query.mockReset();
        query
            .mockResolvedValueOnce({
                rows: [[ENGLISH.locale, ENGLISH.title, STORED_GROUP_ID]],
            })
            .mockResolvedValueOnce({
                rows: [[ENGLISH.locale], [DUTCH.locale]],
            });
        const insert = vi.fn<
            (version: typeof ENGLISH, groupId: string) => Promise<void>
        >(() => Promise.resolve());

        await seedTranslations(
            resumeCoverLetter,
            ROOT_OWNER_ID,
            [ENGLISH, DUTCH],
            insert,
        );

        expect(insert).not.toHaveBeenCalled();
        expect(query.mock.calls[1]?.[0]).toMatch(
            /"user_id" = \$1 and .*"translation_group_id" = \$2/,
        );
        expect(query.mock.calls[1]?.[1]).toEqual([
            ROOT_OWNER_ID,
            STORED_GROUP_ID,
        ]);
    });

    it('inserts nothing once every language is stored', async () => {
        respondWith([
            [ENGLISH.locale, ENGLISH.title, STORED_GROUP_ID],
            [DUTCH.locale, DUTCH.title, STORED_GROUP_ID],
        ]);
        const insert = vi.fn<
            (version: typeof ENGLISH, groupId: string) => Promise<void>
        >(() => Promise.resolve());

        await seedTranslations(
            resumeCv,
            ROOT_OWNER_ID,
            [ENGLISH, DUTCH],
            insert,
        );

        expect(insert).not.toHaveBeenCalled();
    });
});

describe('seedForRootOwners', () => {
    it('seeds every group for every root owner and passes the owner along', async () => {
        query.mockReset();
        query
            .mockResolvedValueOnce({ rows: [['owner-a'], ['owner-b']] })
            .mockResolvedValue({ rows: [] });
        const insert = vi.fn<
            (
                version: typeof ENGLISH,
                groupId: string,
                userId: string,
            ) => Promise<void>
        >(() => Promise.resolve());

        await seedForRootOwners(resumeCv, [[ENGLISH, DUTCH]], insert);

        expect(
            insert.mock.calls.map(([version, , userId]) => [
                version.locale,
                userId,
            ]),
        ).toEqual([
            [ENGLISH.locale, 'owner-a'],
            [DUTCH.locale, 'owner-a'],
            [ENGLISH.locale, 'owner-b'],
            [DUTCH.locale, 'owner-b'],
        ]);
    });
});
