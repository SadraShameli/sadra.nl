import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import DrawdownDurationPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DrawdownDurationPanel';
import { buildSimInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCalculator';
import { type SimOutputs, simulate } from '~/lib/prop-calculator';

import { statStripCaption } from './statStripValue';

const UNDERWATER_LABEL = 'Days below the top';
const RECOVERY_LABEL = 'Average recovery';
const V_SHAPE_LABEL = 'Up faster than down';

const UNDERWATER_DEFINITION = 'Average share of all days';
const RECOVERY_DEFINITION = 'From the low to a new top';
const V_SHAPE_DEFINITION = 'The way back took under 40% of the days';

function fallsOf(curve: readonly number[]): number[] {
    let top = -Infinity;
    return curve.map((value) => {
        top = Math.max(top, value);
        return value - top;
    });
}

function risingFrom(start: number, length: number): number[] {
    return Array.from({ length }, (_, index) => start + index);
}

const SLOW_DEEP_CURVE = [
    100, 50, 60, 70, 80, 90, 95, 99, 99.5, 99.9, 99.95, 99.99, 100.5,
];

const QUICK_V_CURVE = [100, 99, 98, 97, 96, 95, ...risingFrom(101, 24)];

const MIXED_CURVE = [
    100,
    99,
    98,
    97,
    96,
    90,
    101,
    100,
    100.2,
    100.4,
    100.6,
    100.8,
    100.9,
    101.5,
    ...risingFrom(102, 26),
];

const NEVER_RECOVERED_CURVE = [100, 90, 80, 70];

describe('DrawdownDurationPanel grades time underwater and recovery time in words, and leaves the V-shape share ungraded, not colour (wave 7 review)', () => {
    let container: HTMLDivElement;
    let root: Root;
    const base = simulate(
        buildSimInputs({ ...defaultCalculatorState(), trials: 200 }),
    );

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    function render(curve: readonly number[]): void {
        const result: SimOutputs = {
            ...base,
            sampleDrawdownCurves: [fallsOf(curve)],
        };
        act(() => {
            root.render(<DrawdownDurationPanel result={result} />);
        });
    }

    function captionOf(label: string): string | undefined {
        return statStripCaption(container, label)?.textContent;
    }

    it('calls a long, slow, deep drawdown prolonged and slow', () => {
        render(SLOW_DEEP_CURVE);
        expect(captionOf(UNDERWATER_LABEL)).toBe(
            `${UNDERWATER_DEFINITION} · Long`,
        );
        expect(captionOf(RECOVERY_LABEL)).toBe(`${RECOVERY_DEFINITION} · Slow`);
        expect(captionOf(V_SHAPE_LABEL)).toBe(V_SHAPE_DEFINITION);
    });

    it('calls a short dip that snaps back brief and fast', () => {
        render(QUICK_V_CURVE);
        expect(captionOf(UNDERWATER_LABEL)).toBe(
            `${UNDERWATER_DEFINITION} · Short`,
        );
        expect(captionOf(RECOVERY_LABEL)).toBe(`${RECOVERY_DEFINITION} · Fast`);
        expect(captionOf(V_SHAPE_LABEL)).toBe(V_SHAPE_DEFINITION);
    });

    it('calls one quick and one slow recovery moderate', () => {
        render(MIXED_CURVE);
        expect(captionOf(UNDERWATER_LABEL)).toBe(
            `${UNDERWATER_DEFINITION} · Moderate`,
        );
        expect(captionOf(RECOVERY_LABEL)).toBe(
            `${RECOVERY_DEFINITION} · Moderate`,
        );
        expect(captionOf(V_SHAPE_LABEL)).toBe(V_SHAPE_DEFINITION);
    });

    it('grades no recovery when no drawdown ever recovered, leaving only the definitions', () => {
        render(NEVER_RECOVERED_CURVE);
        expect(captionOf(UNDERWATER_LABEL)).toBe(
            `${UNDERWATER_DEFINITION} · Long`,
        );
        expect(captionOf(RECOVERY_LABEL)).toBe(RECOVERY_DEFINITION);
        expect(captionOf(V_SHAPE_LABEL)).toBe(V_SHAPE_DEFINITION);
    });
});
