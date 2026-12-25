import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import FinalBalanceHistogramView from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/charts/FinalBalanceHistogramView';
import { buildSimInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCalculator';
import { simulate } from '~/lib/prop-calculator';

const shown = vi.hoisted(() => ({ marks: [] as string[] }));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/charts/HistogramChartView',
    () => ({
        default: ({ marks }: { marks: readonly { id: string }[] }) => {
            shown.marks = marks.map(({ id }) => id);
            return null;
        },
    }),
);

describe('FinalBalanceHistogramView', () => {
    it.each([
        [3000, ['start', 'target']],
        [0, ['start']],
    ])('marks a profit target of %d as %j', (profitTarget, marks) => {
        const result = {
            ...simulate(
                buildSimInputs({ ...defaultCalculatorState(), trials: 100 }),
            ),
            profitTarget,
        };
        renderToString(createElement(FinalBalanceHistogramView, { result }));
        expect(shown.marks).toEqual(marks);
    });
});
