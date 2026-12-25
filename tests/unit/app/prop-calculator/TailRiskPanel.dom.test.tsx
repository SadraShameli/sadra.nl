import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import TailRiskPanel, {
    type LossLimits,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/TailRiskPanel';
import { buildSimInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCalculator';
import { type SimOutputs, simulate } from '~/lib/prop-calculator';

import { missingValueText } from './missingValue';
import { statStripCaption, statStripValue } from './statStripValue';
import { clickColumnHeader, columnTexts } from './tableSorting';

const TAIL_RATIO_LABEL = 'Best against worst cases';

const TRIALS_PER_SIDE = 50;

const DOWNSIDE_LOSS = 1000;

const WIDE_LIMITS: LossLimits = {
    accountSize: 50_000,
    drawdown: { amount: 30_000 },
    fundedDrawdown: { amount: 30_000 },
};

const TIGHT_LIMITS: LossLimits = {
    accountSize: 50_000,
    drawdown: { amount: 2000 },
    fundedDrawdown: { amount: 2000 },
};

function resultWithUpsideGain(base: SimOutputs, gain: number): SimOutputs {
    return {
        ...base,
        finalBalances: [
            ...Array.from(
                { length: TRIALS_PER_SIDE },
                () => base.accountSize - DOWNSIDE_LOSS,
            ),
            ...Array.from(
                { length: TRIALS_PER_SIDE },
                () => base.accountSize + gain,
            ),
        ],
    };
}

describe('TailRiskPanel grades the tail ratio in words, not colour (wave 7 review)', () => {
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

    function render(result: SimOutputs, plan = WIDE_LIMITS): void {
        act(() => {
            root.render(<TailRiskPanel plan={plan} result={result} />);
        });
    }

    it.each([
        { bench: 'Healthy', gain: 3000, ratio: '3' },
        { bench: 'Weak', gain: 1200, ratio: '1.2' },
        { bench: 'More loss than gain', gain: 600, ratio: '0.6' },
    ])(
        'reads a $ratio tail ratio as $bench beside its definition',
        ({ bench, gain, ratio }) => {
            render(resultWithUpsideGain(base, gain));
            expect(
                statStripValue(container, TAIL_RATIO_LABEL)?.textContent,
            ).toBe(ratio);
            expect(
                statStripCaption(container, TAIL_RATIO_LABEL)?.textContent,
            ).toBe(`Gain of the best divided by loss of the worst · ${bench}`);
        },
    );
});

function figureLines(cell: HTMLElement | undefined): string[] {
    const figure = cell?.querySelector('span');
    return [...(figure?.children ?? [])].map((line) => line.textContent);
}

function repeated(count: number, balance: number): number[] {
    return Array.from({ length: count }, () => balance);
}

function resultWithOutcomes(
    base: SimOutputs,
    outcomes: readonly { count: number; share: number }[],
): SimOutputs {
    return {
        ...base,
        finalBalances: outcomes.flatMap(({ count, share }) =>
            repeated(count, base.accountSize * (1 + share)),
        ),
    };
}

function scenarioCells(scope: ParentNode, label: string): HTMLElement[] {
    const row = [
        ...scope.querySelectorAll(
            ':scope .app-prop-calculator__tail-risk-table tbody tr',
        ),
    ].find((candidate) => candidate.firstElementChild?.textContent === label);
    return [...(row?.querySelectorAll<HTMLElement>('td') ?? [])];
}

describe('TailRiskPanel grades P(loss) and P(gain) in words, not colour (wave 8)', () => {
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

    function render(result: SimOutputs, plan = WIDE_LIMITS): void {
        act(() => {
            root.render(<TailRiskPanel plan={plan} result={result} />);
        });
    }

    it('writes a grade word under each probability', () => {
        render(
            resultWithOutcomes(base, [
                { count: 5, share: -0.6 },
                { count: 15, share: -0.3 },
                { count: 10, share: -0.15 },
                { count: 10, share: 0 },
                { count: 30, share: 0.15 },
                { count: 30, share: 0.3 },
            ]),
        );
        const [, lossAt10, gainAt10] = scenarioCells(
            container,
            '10% of capital',
        );
        const [, lossAt25, gainAt25] = scenarioCells(
            container,
            '25% of capital',
        );
        const [, lossAt50] = scenarioCells(container, '50% of capital');
        expect(figureLines(lossAt10)).toStrictEqual(['30%', 'High']);
        expect(figureLines(lossAt25)).toStrictEqual(['20%', 'Moderate']);
        expect(figureLines(lossAt50)).toStrictEqual(['5%', 'Low']);
        expect(figureLines(gainAt10)).toStrictEqual(['60%', 'Large']);
        expect(figureLines(gainAt25)).toStrictEqual(['30%', 'Fair']);
    });

    it('leaves out losses the limit of the account makes impossible, says so, and keeps the gains', () => {
        render(
            resultWithOutcomes(base, [
                { count: 70, share: -0.04 },
                { count: 30, share: 0.15 },
            ]),
            TIGHT_LIMITS,
        );
        expect(container.textContent).toContain(
            'You cannot lose 10% of the capital: the account is lost at $2,000 below the start.',
        );
        expect(container.textContent).not.toContain('Chance to lose this much');
        const [, gainAt10] = scenarioCells(container, '10% of capital');
        expect(figureLines(gainAt10)).toStrictEqual(['30%', 'Fair']);
    });

    it('shows one loss when all bad cases end at the same one, and four when they differ', () => {
        render(resultWithOutcomes(base, [{ count: 100, share: -0.04 }]));
        expect(container.textContent).toContain(
            'All bad cases end at the same loss',
        );
        expect(container.textContent).not.toContain('Average of the worst 1%');
        render(
            resultWithOutcomes(base, [
                { count: 2, share: -0.3 },
                { count: 8, share: -0.1 },
                { count: 90, share: 0.1 },
            ]),
        );
        expect(container.textContent).toContain('Average of the worst 1%');
        expect(container.textContent).not.toContain(
            'All bad cases end at the same loss',
        );
    });

    it('keeps the unmeasured gain last in both sort directions', () => {
        render(
            resultWithOutcomes(base, [
                { count: 50, share: 0.15 },
                { count: 50, share: -0.6 },
            ]),
        );
        const table = container.querySelector(
            '.app-prop-calculator__tail-risk-table',
        );
        if (table === null) throw new Error('no tail risk table');
        for (let click = 0; click < 2; click++) {
            clickColumnHeader(table, 'Chance to win this much');
            expect(
                columnTexts(table, 'Chance to win this much').at(-1),
            ).toContain(missingValueText());
        }
    });

    it('leaves out what no simulation reaches and says so in one line', () => {
        render(
            resultWithOutcomes(base, [
                { count: 60, share: -0.05 },
                { count: 40, share: 0.12 },
            ]),
        );
        expect(scenarioCells(container, '10% of capital')).toHaveLength(3);
        expect(scenarioCells(container, '25% of capital')).toHaveLength(0);
        expect(container.textContent).toContain(
            'No simulation loses or wins 25% or 50% of the capital.',
        );
    });

    it('shows no table when every row would be 0%', () => {
        render(
            resultWithOutcomes(base, [{ count: 100, share: -0.04 }]),
            TIGHT_LIMITS,
        );
        expect(container.querySelector('table')).toBeNull();
        expect(container.textContent).toContain(
            'No simulation wins 10% or 25% of the capital.',
        );
    });
});
