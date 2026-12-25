import type * as Recharts from 'recharts';

import { act, cloneElement, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('recharts', async (importOriginal) => {
    const actual = await importOriginal<typeof Recharts>();
    return {
        ...actual,
        ResponsiveContainer: ({ children }: { children: ReactElement }) =>
            cloneElement(children, { height: 256, width: 326 } as never),
    };
});

import {
    OutcomeBarChart,
    OutcomeMeasure,
} from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/analytics/OutcomeBarChart';

const WINDOWS = [
    'First of the morning',
    'Second of the morning',
    'First of the afternoon',
    'Second of the afternoon',
];

describe('the bars of the trade analytics on a phone', () => {
    let container: HTMLDivElement;
    let root: Root;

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

    function names(): string[] {
        return [
            ...container.querySelectorAll(
                ':scope .recharts-xAxis-tick-labels text',
            ),
        ].map((element) =>
            [...element.querySelectorAll('tspan')]
                .map((line) => line.textContent)
                .join(' ')
                .replaceAll(/\s+/gu, ' '),
        );
    }

    it('gives every bar its name and its number of trades', () => {
        act(() => {
            root.render(
                <OutcomeBarChart
                    bars={WINDOWS.map((name, index) => ({
                        count: index + 1,
                        name,
                        value: index / 4,
                    }))}
                    measure={OutcomeMeasure.WinRate}
                    nameLabel="Grade"
                />,
            );
        });
        expect(names()).toEqual(
            WINDOWS.map((name, index) => `${name} (${String(index + 1)})`),
        );
    });

    it('puts every number of trades on a line of its own', () => {
        act(() => {
            root.render(
                <OutcomeBarChart
                    bars={[
                        { count: 3, name: 'A', value: 0.7 },
                        { count: 12, name: 'A+', value: 0.4 },
                    ]}
                    measure={OutcomeMeasure.WinRate}
                    nameLabel="Grade"
                />,
            );
        });
        expect(
            [
                ...container.querySelectorAll(
                    ':scope .recharts-xAxis-tick-labels tspan',
                ),
            ].map((line) => line.textContent),
        ).toEqual(['A', '(3)', 'A+', '(12)']);
    });

    it('writes the value at every bar, also at zero, and none without trades', () => {
        act(() => {
            root.render(
                <OutcomeBarChart
                    bars={[
                        { count: 3, name: 'A', value: 0.7 },
                        { count: 2, name: 'B', value: 0 },
                        { count: 0, name: 'C', value: 0 },
                    ]}
                    measure={OutcomeMeasure.AverageR}
                    nameLabel="Grade"
                />,
            );
        });
        expect(
            [...container.querySelectorAll('[data-slot="bar-label"]')].map(
                (label) => label.firstElementChild?.textContent,
            ),
        ).toEqual(['+0.7', '0']);
    });

    it('writes 0% at a grade that only lost, so it does not look like no trades', () => {
        act(() => {
            root.render(
                <OutcomeBarChart
                    bars={[
                        { count: 12, name: 'A', value: 0.5 },
                        { count: 2, name: 'D', value: 0 },
                    ]}
                    measure={OutcomeMeasure.WinRate}
                    nameLabel="Grade"
                />,
            );
        });
        expect(
            [...container.querySelectorAll('[data-slot="bar-label"]')].map(
                (label) => label.firstElementChild?.textContent,
            ),
        ).toEqual(['50%', '0%']);
        expect(names()).toEqual(['A (12)', 'D (2)']);
    });
});
