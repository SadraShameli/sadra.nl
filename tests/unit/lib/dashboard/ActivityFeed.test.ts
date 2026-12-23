import { describe, expect, it } from 'vitest';

import { mergeActivity } from '~/lib/dashboard/ActivityFeed';
import { ActivityKind } from '~/lib/dashboard/overview';

import { assessment, record, workout } from './overviewFixtures';

const PAYOUT = {
    accountId: 'account',
    accountLabel: 'Funded 50K',
    id: 'payout',
    paidOn: '2026-12-22',
};

describe('mergeActivity', () => {
    it('merges every source newest first', () => {
        const entries = mergeActivity({
            assessments: [assessment()],
            payouts: [PAYOUT],
            records: [record()],
            workouts: [workout()],
        });
        expect(entries.map(({ kind }) => kind)).toEqual([
            ActivityKind.Assessment,
            ActivityKind.Workout,
            ActivityKind.Payout,
            ActivityKind.Record,
        ]);
    });

    it('keeps the 4 newest entries', () => {
        const entries = mergeActivity({
            assessments: [],
            payouts: [PAYOUT],
            records: [],
            workouts: [21, 20, 19, 18, 17].map((day) =>
                workout({
                    endedAt: new Date(Date.UTC(2026, 11, day)),
                    id: String(day),
                }),
            ),
        });
        expect(
            entries.map((entry) =>
                entry.kind === ActivityKind.Workout
                    ? entry.workout.id
                    : entry.kind,
            ),
        ).toEqual([ActivityKind.Payout, '21', '20', '19']);
    });

    it('dates a workout by when it ended and skips open ones', () => {
        const finished = workout();
        const entries = mergeActivity({
            assessments: [],
            payouts: [],
            records: [],
            workouts: [workout({ endedAt: null, id: 'open' }), finished],
        });
        expect(entries).toEqual([
            {
                at: finished.endedAt,
                kind: ActivityKind.Workout,
                workout: finished,
            },
        ]);
    });

    it('skips assessments without an outcome', () => {
        expect(
            mergeActivity({
                assessments: [assessment({ outcome: null })],
                payouts: [],
                records: [],
                workouts: [],
            }),
        ).toEqual([]);
    });

    it('keeps the stored payout date beside its UTC midnight', () => {
        expect(
            mergeActivity({
                assessments: [],
                payouts: [PAYOUT],
                records: [],
                workouts: [],
            }),
        ).toEqual([
            {
                ...PAYOUT,
                at: new Date('2026-12-22T00:00:00Z'),
                kind: ActivityKind.Payout,
            },
        ]);
    });
});
