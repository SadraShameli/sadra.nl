import { describe, expect, it, vi } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { LOCALE_HEADER } from '~/lib/i18n/localeHeader';
import { liftingExerciseRouter } from '~/server/api/routers/lifting/exercise';
import { createCallerFactory } from '~/server/api/trpc';

const catalog = vi.hoisted(() => ({
    aliases: {},
    rows: [
        {
            equipment: 'barbell',
            id: 'bench',
            isCustom: false,
            name: 'Bench Press',
            primaryMuscle: 'chest',
        },
        {
            equipment: 'cable',
            id: 'row',
            isCustom: false,
            name: 'Seated Row',
            primaryMuscle: 'back',
        },
    ],
}));

vi.mock('~/lib/auth/server', () => ({ auth: {} }));
vi.mock('~/server/db', () => ({ db: {}, liftingExercise: {} }));
vi.mock('~/lib/lifting/OfficialCatalog', () => ({
    loadOfficialExercise: vi.fn(),
    loadOfficialExercises: () => Promise.resolve(catalog),
}));

async function namesFound(locale: Locale, search: string): Promise<string[]> {
    const context: unknown = {
        db: {},
        headers: new Headers({ [LOCALE_HEADER]: locale }),
        session: { user: { id: 'lifter' } },
    };
    const caller = createCallerFactory(liftingExerciseRouter)(context as never);
    const rows = await caller.list({ includeCustom: false, search });
    return rows.map((row) => row.name);
}

describe('exercise search', () => {
    it('finds an exercise by the muscle label the reader sees', async () => {
        expect(await namesFound(Locale.Dutch, 'Borst')).toEqual([
            'Bench Press',
        ]);
        expect(await namesFound(Locale.English, 'chest')).toEqual([
            'Bench Press',
        ]);
        expect(await namesFound(Locale.Dutch, 'chest')).toEqual([]);
    });
});
