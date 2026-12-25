import { describe, expect, it } from 'vitest';

import { resultCalendar } from '~/lib/dashboard';

import { assessment } from './overviewFixtures';

const THURSDAY = new Date('2026-12-24T15:00:00Z');

function cellOn(date: string, ...trades: ReturnType<typeof resultOn>[]) {
    return resultCalendar(trades, THURSDAY)
        .weeks.flatMap(({ days }) => days)
        .find((cell) => cell.date === date);
}

function resultOn(at: string, outcomeR: null | number) {
    return assessment({ createdAt: new Date(at), outcomeR });
}

describe('resultCalendar', () => {
    it('shows five weeks from Monday to Friday and marks today', () => {
        const { dayCount, weeks } = resultCalendar([], THURSDAY);
        expect(dayCount).toBe(5);
        expect(weeks.map(({ monday }) => monday)).toEqual([
            '2026-11-23',
            '2026-11-30',
            '2026-12-07',
            '2026-12-14',
            '2026-12-21',
        ]);
        expect(
            weeks
                .flatMap(({ days }) => days)
                .filter(({ isToday }) => isToday)
                .map(({ date }) => date),
        ).toEqual(['2026-12-24']);
    });

    it('adds the trades of one day up and keeps a flat day apart from no trades', () => {
        expect(
            cellOn(
                '2026-12-22',
                resultOn('2026-12-22T15:00:00Z', 2),
                resultOn('2026-12-22T16:00:00Z', -2),
            )?.resultR,
        ).toBe(0);
        expect(
            cellOn('2026-12-22', resultOn('2026-12-22T15:00:00Z', null))
                ?.resultR,
        ).toBeNull();
    });

    it('leaves the R of a trade that was not taken out', () => {
        const at = new Date('2026-12-22T15:00:00Z');
        expect(
            resultCalendar(
                [
                    assessment({
                        createdAt: at,
                        outcome: 'no-trade',
                        outcomeR: 2,
                    }),
                ],
                THURSDAY,
            )
                .weeks.flatMap(({ days }) => days)
                .find(({ date }) => date === '2026-12-22'),
        ).toMatchObject({ resultR: null, tradeCount: 1 });
    });

    it('counts the trades of a day that have no R yet', () => {
        const open = resultOn('2026-12-19T15:00:00Z', null);
        expect(cellOn('2026-12-19', open, open)).toMatchObject({
            resultR: null,
            tradeCount: 2,
        });
        expect(resultCalendar([open], THURSDAY).dayCount).toBe(7);
    });

    it('puts a late trade on its trading day in New York', () => {
        const trade = resultOn('2026-12-23T03:00:00Z', 1);
        expect(cellOn('2026-12-22', trade)?.resultR).toBe(1);
        expect(cellOn('2026-12-23', trade)?.resultR).toBeNull();
    });

    it('adds the weekend only when it was traded', () => {
        const { dayCount, weeks } = resultCalendar(
            [resultOn('2026-12-19T15:00:00Z', 1)],
            THURSDAY,
        );
        expect(dayCount).toBe(7);
        expect(weeks.every(({ days }) => days.length === 7)).toBe(true);
    });
});
