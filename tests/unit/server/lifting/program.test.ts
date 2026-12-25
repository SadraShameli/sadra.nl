import { describe, expect, it, vi } from 'vitest';

import { OFFICIAL_PROGRAMS } from '~/lib/lifting/programs/official';
import { programScheduleSchema } from '~/lib/lifting/schemas';
import { liftingProgramRouter } from '~/server/api/routers/lifting/program';
import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import {
    assertUserScopedWhere,
    createFakeDatabase,
    type FakeRow,
    type IssuedQuery,
    readTable,
    TransactionStep,
    transactionSteps,
    writeTable,
} from '../fakeDatabase';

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

const USER_ID = 'lifting-user';
const OTHER_USER_ID = 'other-lifting-user';
const PROGRAM_ID = '00000000-0000-4000-8000-000000000001';
const PROGRAM_TABLE = 'sadranl_lifting_program';

const VALID_SCHEDULE = {
    weeks: [
        {
            days: [
                {
                    blocks: [
                        {
                            exerciseSlug: 'back-squat',
                            kind: 'straight',
                            reps: 5,
                            sets: 3,
                        },
                    ],
                    name: 'Day 1',
                },
            ],
        },
    ],
};

const FOREIGN_PRIVATE_PROGRAM: FakeRow = {
    category: 'strength',
    created_at: new Date('2026-01-01T00:00:00Z'),
    days_per_week: 1,
    description: 'private notes',
    id: PROGRAM_ID,
    is_official: false,
    is_public: false,
    length_weeks: 1,
    name: 'Secret plan',
    owner_id: OTHER_USER_ID,
    schedule: VALID_SCHEDULE,
    slug: 'secret-plan',
    updated_at: new Date('2026-01-01T00:00:00Z'),
};

function callerWith(programs: readonly FakeRow[]) {
    const { database, queries } = createFakeDatabase((query) => {
        if (readTable(query) === PROGRAM_TABLE) {
            return programs.filter((row) => isVisibleTo(query, row));
        }
        return writeTable(query) === null
            ? []
            : [{ id: PROGRAM_ID, slug: 'x' }];
    });
    const caller = createCallerFactory(
        createTRPCRouter({ program: liftingProgramRouter }),
    )({
        db: database,
        headers: new Headers(),
        session: {
            user: { email: 'lifter@example.com', id: USER_ID, role: 'user' },
        } as never,
    });
    return { caller, queries };
}

function isVisibleTo(query: IssuedQuery, row: FakeRow): boolean {
    const ownerParameter = /"owner_id" = \$(\d+)/.exec(query.text);
    const isScopesOwner = ownerParameter?.[1] !== undefined;
    if (!isScopesOwner) return true;
    const owner = query.params[Number(ownerParameter[1]) - 1];
    const isAllowsShared = /"owner_id" is null/i.test(query.text);
    return row.owner_id === owner || (isAllowsShared && row.owner_id === null);
}

function writesOf(queries: readonly IssuedQuery[]): readonly IssuedQuery[] {
    return queries.filter((query) => writeTable(query) !== null);
}

describe('lifting program visibility', () => {
    it('refuses to clone another user private program and writes nothing', async () => {
        const { caller, queries } = callerWith([FOREIGN_PRIVATE_PROGRAM]);
        await expect(
            caller.program.cloneToCustom({ id: PROGRAM_ID }),
        ).rejects.toMatchObject({ code: 'NOT_FOUND' });
        expect(writesOf(queries)).toEqual([]);
    });

    it('refuses to enroll in another user private program and writes nothing', async () => {
        const { caller, queries } = callerWith([FOREIGN_PRIVATE_PROGRAM]);
        await expect(
            caller.program.enroll({
                oneRepMaxes: {},
                programId: PROGRAM_ID,
                startDate: '2026-10-01',
            }),
        ).rejects.toMatchObject({ code: 'NOT_FOUND' });
        expect(writesOf(queries)).toEqual([]);
    });
});

describe('lifting program schedule validation', () => {
    it('rejects a custom program whose schedule has no weeks', async () => {
        const { caller, queries } = callerWith([]);
        await expect(
            caller.program.createCustom({
                category: 'strength',
                daysPerWeek: 1,
                lengthWeeks: 1,
                name: 'Empty',
                schedule: {} as never,
            }),
        ).rejects.toMatchObject({ code: 'BAD_REQUEST' });
        expect(writesOf(queries)).toEqual([]);
    });

    it('accepts every official program schedule', () => {
        for (const program of OFFICIAL_PROGRAMS) {
            expect(
                programScheduleSchema.safeParse(program.schedule).success,
                program.slug,
            ).toBe(true);
        }
    });

    it('accepts a custom program with a complete schedule', async () => {
        const { caller, queries } = callerWith([]);
        await caller.program.createCustom({
            category: 'strength',
            daysPerWeek: 1,
            lengthWeeks: 1,
            name: 'Full',
            schedule: VALID_SCHEDULE,
        });
        expect(writesOf(queries)).toHaveLength(1);
    });
});

function callerFollowing(currentWeek: number, isOwned = true) {
    const { database, queries } = createFakeDatabase((query) => {
        if (readTable(query) === 'sadranl_lifting_user_program')
            return [
                {
                    current_day: 1,
                    current_week: currentWeek,
                    id: 'enrollment',
                },
            ];
        return isOwned && writeTable(query) === PROGRAM_TABLE
            ? [{ slug: 'shorter-plan' }]
            : [];
    });
    const caller = createCallerFactory(liftingProgramRouter)({
        db: database,
        headers: new Headers(),
        session: { user: { id: USER_ID, role: 'user' } } as never,
    });
    return { caller, queries };
}

describe('changing an own program', () => {
    const INPUT = {
        category: 'strength',
        daysPerWeek: 1,
        id: PROGRAM_ID,
        lengthWeeks: 1,
        name: 'Shorter plan',
        schedule: VALID_SCHEDULE,
    } as const;

    it('only changes a program of the user that is not built in', async () => {
        const { caller, queries } = callerFollowing(1);
        await expect(caller.updateCustom(INPUT)).resolves.toEqual({
            slug: 'shorter-plan',
        });
        const [update] = writesOf(queries);
        expect(update?.text).toMatch(/"owner_id" = \$\d+/u);
        expect(update?.text).toMatch(/"is_official" = \$\d+/u);
        expect(update?.params).toContain(USER_ID);
        expect(writesOf(queries)).toHaveLength(1);
    });

    it('refuses a program of somebody else', async () => {
        const { caller, queries } = callerFollowing(1, false);
        await expect(caller.updateCustom(INPUT)).rejects.toMatchObject({
            code: 'NOT_FOUND',
        });
        expect(writesOf(queries)).toHaveLength(1);
    });

    it('moves somebody who was further along to the last day that is left', async () => {
        const { caller, queries } = callerFollowing(5);
        await caller.updateCustom(INPUT);
        const [, moved] = writesOf(queries);
        expect(writeTable(moved ?? { params: [], text: '' })).toBe(
            'sadranl_lifting_user_program',
        );
        expect(moved?.params).toContain(USER_ID);
        expect(moved?.params.slice(0, 2)).toEqual([1, 1]);
    });
});

describe('resuming a paused program', () => {
    const ENROLLMENT_ID = '00000000-0000-4000-8000-000000000002';

    function callerWithEnrollment(isOwned: boolean) {
        const { database, queries } = createFakeDatabase((query) =>
            isOwned && /returning/iu.test(query.text)
                ? [{ id: ENROLLMENT_ID }]
                : [],
        );
        const caller = createCallerFactory(liftingProgramRouter)({
            db: database,
            headers: new Headers(),
            session: { user: { id: USER_ID, role: 'user' } } as never,
        });
        return { caller, queries };
    }

    it('pauses the other active program of the user with it', async () => {
        const { caller, queries } = callerWithEnrollment(true);
        await caller.updateEnrollment({ id: ENROLLMENT_ID, status: 'active' });
        const writes = writesOf(queries);
        expect(writes).toHaveLength(2);
        for (const write of writes) assertUserScopedWhere(write, USER_ID);
        const paused = writes.find(({ params }) => params.includes('paused'));
        expect(paused?.text).toMatch(/"id" <> \$\d+/u);
        expect(paused?.params).toEqual(
            expect.arrayContaining(['active', ENROLLMENT_ID]),
        );
        expect(transactionSteps(queries)).toEqual([
            TransactionStep.Begin,
            TransactionStep.Commit,
        ]);
    });

    it('leaves the other program alone when the enrollment is not found', async () => {
        const { caller, queries } = callerWithEnrollment(false);
        await expect(
            caller.updateEnrollment({ id: ENROLLMENT_ID, status: 'active' }),
        ).rejects.toMatchObject({ code: 'NOT_FOUND' });
        expect(writesOf(queries)).toHaveLength(1);
    });

    it('leaves the other program alone when only the maxes change', async () => {
        const { caller, queries } = callerWithEnrollment(true);
        await caller.updateEnrollment({ id: ENROLLMENT_ID, oneRepMaxes: {} });
        expect(writesOf(queries)).toHaveLength(1);
    });
});
