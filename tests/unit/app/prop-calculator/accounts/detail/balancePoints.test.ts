import { describe, expect, it } from 'vitest';

import {
    balancePointsOf,
    type PointSnapshot,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/detail/balancePoints';
import { AccountEventKind, AccountStage, usdCents } from '~/lib/prop-accounts';

function snapshotOf(
    id: string,
    asOf: string,
    balanceCents: number,
): PointSnapshot {
    return {
        asOf,
        balanceCents: usdCents(balanceCents),
        createdAt: new Date(`${asOf}T12:00:00Z`),
        id,
    };
}

const SNAPSHOTS = [
    snapshotOf('funded', '2026-12-20', 5_060_000),
    snapshotOf('eval', '2026-12-01', 5_310_000),
];

const ACCOUNT = {
    fundedOn: '2026-12-10',
    purchasedOn: '2026-11-01',
    stage: AccountStage.Funded,
};

const EVENTS = [
    { kind: AccountEventKind.EvalPassed, occurredOn: '2026-12-10' },
];

function idsOf(snapshots: readonly PointSnapshot[]) {
    return balancePointsOf({
        account: ACCOUNT,
        cushionAt: () => null,
        events: [],
        facts: null,
        snapshots,
    }).map(({ id }) => id);
}

describe('balancePointsOf', () => {
    it('sorts by date and marks which balances belong to the stage of now', () => {
        const points = balancePointsOf({
            account: ACCOUNT,
            cushionAt: () => null,
            events: EVENTS,
            facts: { isInstantFunded: false },
            snapshots: SNAPSHOTS,
        });

        expect(points.map(({ id, isInStage }) => [id, isInStage])).toEqual([
            ['eval', false],
            ['funded', true],
        ]);
    });

    it('draws the limit where the cushion ends, and none where it is not known', () => {
        const points = balancePointsOf({
            account: ACCOUNT,
            cushionAt: ({ id }) => (id === 'funded' ? 1100 : null),
            events: EVENTS,
            facts: { isInstantFunded: false },
            snapshots: SNAPSHOTS,
        });

        expect(points.map(({ limit }) => limit)).toEqual([null, 49_500]);
    });

    it('keeps every balance of a money-only account in one line', () => {
        const points = balancePointsOf({
            account: ACCOUNT,
            cushionAt: () => null,
            events: [],
            facts: null,
            snapshots: SNAPSHOTS,
        });

        expect(points.every(({ isInStage }) => isInStage)).toBe(true);
    });

    it('keeps two balances of one day, ordered by the time they were added and then by id', () => {
        const morning = new Date('2026-12-02T08:00:00Z');
        const snapshots = [
            snapshotOf('later-day', '2026-12-03', 1),
            { ...snapshotOf('b', '2026-12-01', 2), createdAt: morning },
            snapshotOf('z', '2026-12-01', 3),
            { ...snapshotOf('a', '2026-12-01', 4), createdAt: morning },
        ];
        expect(idsOf(snapshots)).toEqual(['z', 'a', 'b', 'later-day']);
        expect(snapshots.map(({ id }) => id)).toEqual([
            'later-day',
            'b',
            'z',
            'a',
        ]);
        expect(idsOf([])).toEqual([]);
    });

    it('turns cents into exact dollars', () => {
        const points = balancePointsOf({
            account: ACCOUNT,
            cushionAt: () => null,
            events: [],
            facts: null,
            snapshots: [
                snapshotOf('a', '2026-12-01', 5_000_001),
                snapshotOf('b', '2026-12-02', -250_050),
            ],
        });
        expect(points.map(({ balance }) => balance)).toEqual([
            50_000.01, -2500.5,
        ]);
    });
});
