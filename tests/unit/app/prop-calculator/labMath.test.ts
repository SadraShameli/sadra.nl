import { describe, expect, it } from 'vitest';

import * as labMath from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/lab/labMath';

describe('lab math leaves the account group split to the engine', () => {
    it('has no grouped pass distribution of its own, so no silent group clamp can drift from the engine check', () => {
        expect(labMath).not.toHaveProperty('groupedPassDistribution');
    });
});

describe('probStreakAtLeast is the exact chance of a run of losses', () => {
    it.each([
        [3, 0.872],
        [4, 0.625],
        [5, 0.391],
        [6, 0.228],
        [7, 0.128],
        [8, 0.071],
        [9, 0.038],
        [10, 0.021],
    ])(
        'gives %i or more in a row in 16 trades at 60%% losses',
        (streak, chance) => {
            expect(labMath.probStreakAtLeast(16, streak, 0.6)).toBeCloseTo(
                chance,
                3,
            );
        },
    );

    it('is the plain power when the run fills every trade', () => {
        expect(labMath.probStreakAtLeast(3, 3, 0.6)).toBeCloseTo(0.216, 10);
    });

    it('keeps the edge cases', () => {
        expect(labMath.probStreakAtLeast(16, 0, 0.6)).toBe(1);
        expect(labMath.probStreakAtLeast(2, 3, 0.6)).toBe(0);
        expect(labMath.probStreakAtLeast(16, 3, 0)).toBe(0);
        expect(labMath.probStreakAtLeast(16, 3, 1)).toBe(1);
    });
});

describe('lab math exports only what the web panels import (WP24)', () => {
    it('drops the binomial helpers and the expectedMaxLossStreak copy that nothing imports', () => {
        expect(
            Object.keys(labMath).toSorted((a, b) => a.localeCompare(b)),
        ).toStrictEqual(['gamblersRuinAsymmetric', 'probStreakAtLeast']);
    });
});
