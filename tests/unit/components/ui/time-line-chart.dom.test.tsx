import type * as Recharts from 'recharts';

import { act, cloneElement, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('recharts', async (importOriginal) => {
    const actual = await importOriginal<typeof Recharts>();
    return {
        ...actual,
        ResponsiveContainer: ({ children }: { children: ReactElement }) =>
            cloneElement(children, { height: 200, width: 600 } as never),
    };
});

import { dayTime } from '~/components/ui/chart/time-axis';
import TimeLineChart from '~/components/ui/chart/time-line-chart';

const POINTS = [
    { at: dayTime('2026-11-01'), value: 80.3 },
    { at: dayTime('2026-11-03'), value: 82.5 },
    { at: dayTime('2026-11-20'), value: 81.4 },
];

function kilograms(value: number): string {
    return `${String(value)} kg`;
}

describe('the shared chart of measurements in time', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(
                <TimeLineChart
                    label="Weight"
                    points={POINTS}
                    tickTextOf={() => kilograms}
                    valueText={kilograms}
                />,
            );
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    function numbers(selector: string, name: string): number[] {
        return [...container.querySelectorAll(selector)].map((element) =>
            Number(element.getAttribute(name)),
        );
    }

    it('draws one line at the height of each number and none between them', () => {
        const lines = numbers('.recharts-cartesian-grid-horizontal line', 'y1');
        const labels = numbers(
            '.recharts-yAxis-tick-labels .recharts-cartesian-axis-tick-value',
            'y',
        );
        expect(lines).toHaveLength(4);
        expect(lines.toSorted((a, b) => a - b)).toEqual(
            labels.toSorted((a, b) => a - b),
        );
        expect(
            container.querySelector('.recharts-cartesian-grid-vertical'),
        ).toBeNull();
        expect(container.textContent).toContain('80 kg');
        expect(container.textContent).toContain('83 kg');
    });

    it('places a dot per measurement at its real distance in time', () => {
        const xs = numbers('.recharts-area-dots circle', 'cx');
        expect(xs).toHaveLength(3);
        const [first = 0, second = 0, third = 0] = xs;
        expect((third - second) / (second - first)).toBeCloseTo(17 / 2, 3);
    });

    it('tells the date and the value of the measurement pointed at', () => {
        const wrapper = container.querySelector('.recharts-wrapper');
        if (wrapper === null) throw new Error('no chart');
        act(() => {
            wrapper.dispatchEvent(
                new MouseEvent('mousemove', {
                    bubbles: true,
                    clientX: 60,
                    clientY: 80,
                }),
            );
            vi.runAllTimers();
        });
        expect(
            container.querySelector('[data-slot="chart-tooltip"]')?.textContent,
        ).toBe('3 Nov 2026Weight82.5 kg');
    });

    it('joins the measurements with straight lines', () => {
        const path = container
            .querySelector('.recharts-area-curve')
            ?.getAttribute('d');
        expect(path).toMatch(/^M[^C]+$/u);
    });

    it('draws the limit as a second line only where one is known', () => {
        expect(container.querySelector('.recharts-line-curve')).toBeNull();
        act(() => {
            root.render(
                <TimeLineChart
                    label="Weight"
                    limitLabel="Limit"
                    points={POINTS.map((point, index) => ({
                        ...point,
                        limit: index === 0 ? null : 79,
                    }))}
                    tickTextOf={() => kilograms}
                    valueText={kilograms}
                />,
            );
        });
        const limit = container.querySelector('.recharts-line-curve');
        expect(limit?.getAttribute('d')).toMatch(/^M[^LM]+L[^LM]+$/u);
        expect(container.textContent).toContain('79 kg');
    });
});
