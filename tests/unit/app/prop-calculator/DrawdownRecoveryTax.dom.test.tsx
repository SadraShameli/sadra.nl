import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import DrawdownDurationPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DrawdownDurationPanel';
import { buildSimInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCalculator';
import { simulate } from '~/lib/prop-calculator/simulator/engine';

describe('the recovery tax table', () => {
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

    it('states the gain needed to recover each drawdown once per row', () => {
        act(() => {
            root.render(
                <DrawdownDurationPanel
                    result={simulate(buildSimInputs(defaultCalculatorState()))}
                />,
            );
        });
        const firstRow = container.querySelector(
            ':scope .app-prop-calculator__recovery-tax-table tbody tr',
        );
        expect(firstRow?.textContent.match(/5\.3%/g)).toHaveLength(1);
    });

    it('writes a grade word under the gain each drawdown needs, in place of the old colours', () => {
        act(() => {
            root.render(
                <DrawdownDurationPanel
                    result={simulate(buildSimInputs(defaultCalculatorState()))}
                />,
            );
        });
        const gainCells = [
            ...container.querySelectorAll(
                ':scope .app-prop-calculator__recovery-tax-table tbody tr td',
            ),
        ];
        expect(
            gainCells.map((cell) =>
                [...(cell.querySelector('span')?.children ?? [])].map(
                    (line) => line.textContent,
                ),
            ),
        ).toStrictEqual([
            ['Needs a gain of 5.3%', 'Light'],
            ['Needs a gain of 11%', 'Light'],
            ['Needs a gain of 18%', 'Moderate'],
            ['Needs a gain of 25%', 'Heavy'],
            ['Needs a gain of 33%', 'Heavy'],
            ['Needs a gain of 49%', 'Heavy'],
        ]);
    });
});
