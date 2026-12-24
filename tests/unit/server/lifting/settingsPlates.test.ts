import { expect, it, vi } from 'vitest';

import { liftingSettingsRouter } from '~/server/api/routers/lifting/settings';
import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import { createFakeDatabase } from '../fakeDatabase';

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', async () => {
    const schema = await import('~/server/db/schemas/lifting');
    return { db: {}, ...schema };
});
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
}));
vi.mock('~/lib/email', () => ({}));
vi.mock('~/lib/notify', () => ({ scheduleFanOut: vi.fn() }));

it.each([
    ['stored plates', [20, 10], [20, 10]],
    ['null', null, []],
    ['texts', ['20 kg'], []],
    ['an object', {}, []],
])('reads %s as a list of plates', async (_name, stored, plates) => {
    const { database } = createFakeDatabase(() => [
        {
            available_plates_kg: stored,
            bar_weight_kg: 20,
            created_at: '2026-10-01T09:00:00.000Z',
            default_rest_seconds: 90,
            unit_distance: 'm',
            unit_length: 'cm',
            unit_weight: 'kg',
            updated_at: '2026-10-01T09:00:00.000Z',
            user_id: 'lifter',
            week_start: 'mon',
        },
    ]);
    const call = createCallerFactory(
        createTRPCRouter({ settings: liftingSettingsRouter }),
    )({
        db: database,
        headers: new Headers(),
        session: { user: { id: 'lifter', role: 'user' } } as never,
    });
    const settings = await call.settings.get();
    expect(settings.availablePlatesKg).toEqual(plates);
});
