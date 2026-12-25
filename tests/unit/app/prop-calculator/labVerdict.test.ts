import { describe, expect, it } from 'vitest';

import {
    type LabFigures,
    labVerdictOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/lab/labVerdict';

function figures(expectedMonthlyNet: number, kHalf: number): LabFigures {
    return {
        expectedMonthlyNet,
        pAtLeastFundedSurvival: { k1: 1, kAll: 0, kHalf },
        trials: 400,
    };
}

function verdictOf(results: Readonly<Record<string, LabFigures>>) {
    return labVerdictOf(
        ['a', 'b', 'c'].map((id) => ({ id })),
        new Map(Object.entries(results)),
    );
}

describe('labVerdictOf', () => {
    it('has no verdict before a result is in', () => {
        expect(verdictOf({})).toBeNull();
    });

    it('prefers a scenario that usually keeps half of the accounts funded and says when a riskier one earns more', () => {
        const verdict = verdictOf({
            a: figures(3000, 0.1),
            b: figures(900, 0.6),
            c: figures(1200, 0.5),
        });
        expect(verdict?.scenario.id).toBe('c');
        expect(verdict?.isMostlyFunded).toBe(true);
        expect(verdict?.doesOutearnAll).toBe(false);
    });

    it('takes the highest net when no scenario usually keeps half of the accounts funded, with the survival of that same scenario', () => {
        const verdict = verdictOf({
            a: figures(3243, 0.09),
            b: figures(900, 0.4),
        });
        expect(verdict?.scenario.id).toBe('a');
        expect(verdict?.isMostlyFunded).toBe(false);
        expect(verdict?.doesOutearnAll).toBe(true);
        expect(verdict?.result.pAtLeastFundedSurvival.kHalf).toBe(0.09);
    });
});
