import { describe, expect, it } from 'vitest';

import { FrameBudget } from '~/lib/site/stage/FrameBudget';

const FAST_FRAME = 1 / 60;
const SLOW_FRAME = 1 / 30;

function record(budget: FrameBudget, frames: number, seconds: number): number {
    return Array.from({ length: frames }, () => budget.record(seconds)).filter(
        Boolean,
    ).length;
}

describe('FrameBudget', () => {
    it('keeps the full resolution while frames are fast', () => {
        const budget = new FrameBudget(0.5);
        expect(record(budget, 400, FAST_FRAME)).toBe(0);
        expect(budget.resolutionShare).toBe(1);
    });

    it('stays at the lower resolution when that makes a slow device faster', () => {
        const budget = new FrameBudget(0.5);
        record(budget, 40, SLOW_FRAME);
        expect(budget.resolutionShare).toBeCloseTo(0.8);
        for (let frame = 0; frame < 4000; frame++)
            budget.record(SLOW_FRAME * budget.resolutionShare + 0.01);
        expect(budget.resolutionShare).toBe(0.5);
    });

    it('returns to full resolution when the browser caps the frame rate', () => {
        const budget = new FrameBudget(0.5);
        record(budget, 4000, SLOW_FRAME);
        expect(budget.resolutionShare).toBe(1);
    });

    it('ignores the long gap after a paused tab', () => {
        const budget = new FrameBudget(0.5);
        expect(record(budget, 100, 4)).toBe(0);
        expect(budget.resolutionShare).toBe(1);
    });
});
