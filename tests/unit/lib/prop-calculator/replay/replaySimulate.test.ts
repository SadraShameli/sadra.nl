import { describe, expect, it } from 'vitest';

import { simulate } from '~/lib/prop-calculator';

import {
    moneyPlan,
    replayOf,
    simInputs,
    trade,
    tradeOn,
} from './replayFixtures';

const WEEK = ['2024-01-08', '2024-01-09', '2024-01-10', '2024-01-11'];

describe('simulate with a replay', () => {
    const plan = moneyPlan();

    it('plays the file in the evaluation and in the funded stage', () => {
        const winners = replayOf(WEEK.map((day) => tradeOn(day, 14, 1)));
        const out = simulate(simInputs(plan, { replay: winners }));
        expect(out.evalPassProbability).toBe(1);
        expect(out.daysToPassP5).toBe(10);
        expect(out.daysToPassP95).toBe(10);
        expect(out.fundedSurvivalProbability).toBe(1);
        expect(out.expectedGrossPayout).toBeCloseTo(60 * 100 * 0.95, 6);

        const losers = replayOf(WEEK.map((day) => tradeOn(day, 14, -1)));
        const lost = simulate(simInputs(plan, { replay: losers }));
        expect(lost.bustProbability).toBe(1);
        expect(lost.expectedGrossPayout).toBe(0);
    });

    it('continues on the calendar after a failed attempt', () => {
        const mixed = replayOf([
            ...WEEK.map((day) => tradeOn(day, 14, -1)),
            ...WEEK.map((day) => tradeOn(day.replace('-01-', '-02-'), 14, 1)),
        ]);
        const inputs = simInputs(plan, {
            maxAttempts: 4,
            replay: mixed,
            riskPerTrade: 300,
            trials: 200,
        });
        const out = simulate(inputs);
        expect(out.expectedAttempts).toBeGreaterThan(1);
        expect(simulate(inputs)).toEqual(out);
    });

    it('passes only once the account is flat', () => {
        const heldWinner = trade(
            '2024-01-08T14:00:00Z',
            '2024-01-08T15:00:00Z',
            20,
        );
        const stillOpen = trade(
            '2024-01-08T14:30:00Z',
            '2024-01-10T15:00:00Z',
            0,
        );
        const out = simulate(
            simInputs(plan, {
                replay: replayOf([heldWinner, stillOpen], { blockDays: 1 }),
                trials: 20,
            }),
        );
        expect(out.daysToPassP50).toBe(3);
    });

    it('refuses inputs the file already carries', () => {
        const inputs = simInputs(plan, {
            idleDayProbability: 0.2,
            replay: replayOf([tradeOn('2024-01-08', 14, 1)]),
        });
        expect(() => simulate(inputs)).toThrow(
            'idleDayProbability cannot be combined with a trade replay',
        );
    });
});
