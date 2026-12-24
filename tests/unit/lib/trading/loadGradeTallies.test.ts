import { expect, it, vi } from 'vitest';

import { loadGradeTallies } from '~/lib/trading/loadGradeTallies';

import {
    assertUserScopedWhere,
    type IssuedQuery,
} from '../../server/fakeDatabase';

const fake = vi.hoisted(() => ({ queries: [] as IssuedQuery[] }));

vi.mock('~/server/db', async () => {
    const { createFakeDatabase } = await import('../../server/fakeDatabase');
    const { tradeAssessments } = await import('~/server/db/schemas/trading');
    const { database, queries } = createFakeDatabase(() => [
        {
            grade: 'A',
            outcomes: '120',
            sum_r: '30',
            wins: '60',
            wins_with_r: '50',
            with_r: '100',
        },
        {
            grade: 'B',
            outcomes: '1',
            sum_r: '0',
            wins: '0',
            wins_with_r: '0',
            with_r: '0',
        },
    ]);
    fake.queries = queries;
    return { db: database, tradeAssessments };
});

it('tallies every recorded outcome of the user per grade in one bounded query', async () => {
    const tallies = await loadGradeTallies('trader');
    expect(tallies.A).toEqual({
        avgR: 0.3,
        outcomes: 120,
        sumR: 30,
        winRate: 0.5,
        winRateWithR: 0.5,
        wins: 60,
        winsWithR: 50,
        withR: 100,
    });
    expect(tallies.B).toMatchObject({ avgR: 0, outcomes: 1, winRateWithR: 0 });
    const [query] = fake.queries;
    if (query === undefined) throw new Error('no query issued');
    expect(fake.queries).toHaveLength(1);
    assertUserScopedWhere(query, 'trader');
    expect(query.text).toContain('group by');
});
