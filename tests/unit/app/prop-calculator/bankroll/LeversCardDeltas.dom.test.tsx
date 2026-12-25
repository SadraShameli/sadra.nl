import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type BankrollLeverRowSummary } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { BankrollLeverKind } from '~/lib/prop-calculator/economics';

import { missingValueText } from '../missingValue';
import { clickColumnHeader, columnTexts } from '../tableSorting';

const harness = vi.hoisted(() => ({
    rows: [] as unknown[],
}));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollVariant',
    () => ({ useBankrollVariant: () => ({ variant: {} }) }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useToolsRequest',
    async () => {
        const { ToolsWorkerPhase } =
            await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker');
        const { ToolsResponseKind } =
            await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages');
        return {
            useToolsRequest: () => ({
                cancel: vi.fn(),
                run: vi.fn(),
                state: {
                    phase: ToolsWorkerPhase.Succeeded,
                    result: {
                        kind: ToolsResponseKind.Levers,
                        rows: harness.rows,
                        runId: 1,
                    },
                },
            }),
        };
    },
);

const { LeversCard } =
    await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/LeversCard');

function leverRow(
    overrides: Partial<BankrollLeverRowSummary>,
): BankrollLeverRowSummary {
    return {
        deltaAttemptPaysProbability: 0,
        deltaEvPerAttempt: 0,
        deltaLossProbability: 0,
        deltaMonthlyNet: 0,
        deltaPassProbability: 0,
        evPerAttempt: 45,
        kind: BankrollLeverKind.Base,
        label: null,
        lossRisk: 0.18,
        monthlyNet: 500,
        passProbability: 0.6,
        value: null,
        ...overrides,
    };
}

describe('LeversCard changes (PT-81 step 3)', () => {
    let root: Root;
    let container: HTMLElement;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    function rowCells(startsWith: string): string[] {
        const row = [
            ...container.querySelectorAll<HTMLTableRowElement>(
                ':scope tbody tr',
            ),
        ].find((tr) => tr.textContent.startsWith(startsWith));
        if (row === undefined) throw new Error(`no row ${startsWith}`);
        return [...row.cells].map((cell) => cell.textContent);
    }

    function headers(): string[] {
        return [...container.querySelectorAll(':scope thead th')].map(
            (th) => th.textContent,
        );
    }

    function render(): void {
        act(() => {
            root.render(<LeversCard />);
        });
    }

    it('shows a risk lever row with its three changes against the base row', () => {
        harness.rows = [
            leverRow({}),
            leverRow({
                deltaAttemptPaysProbability: -0.01,
                deltaLossProbability: 0.05,
                deltaPassProbability: 0.02,
                kind: BankrollLeverKind.Risk,
                lossRisk: 0.23,
                value: 300,
            }),
        ];
        render();
        expect(headers()).toEqual(
            expect.arrayContaining([
                'Difference in chance to pass',
                'Difference in chance of a payout',
                'Difference in chance of a loss',
                'Chance of a loss',
            ]),
        );
        const cells = rowCells('Risk');
        expect(cells).toContain('+2 points');
        expect(cells).toContain('-1 point');
        expect(cells).toContain('+5 points');
        expect(cells).toContain('23%');
    });

    it('shows a loss-risk fall as a negative change', () => {
        harness.rows = [
            leverRow({}),
            leverRow({
                deltaLossProbability: -0.08,
                kind: BankrollLeverKind.TradesPerDay,
                lossRisk: 0.1,
                value: 1,
            }),
        ];
        render();
        expect(rowCells('Trades per day')).toContain('-8 points');
    });

    it('shows the base row with zero changes', () => {
        harness.rows = [
            leverRow({}),
            leverRow({ kind: BankrollLeverKind.Risk, value: 300 }),
        ];
        render();
        const cells = rowCells('As it is now');
        expect(cells.filter((cell) => cell === '·')).toHaveLength(3);
    });

    it('shows the library loss-risk change, not a difference of the two shown loss risks (PT-81b)', () => {
        harness.rows = [
            leverRow({}),
            leverRow({
                deltaLossProbability: 0.031,
                kind: BankrollLeverKind.Risk,
                lossRisk: 0.23,
                value: 300,
            }),
        ];
        render();
        const cells = rowCells('Risk');
        expect(cells).toContain('+3.1 points');
        expect(cells).not.toContain('+5 points');
    });

    it('sorts by the dollars of a change and keeps a missing change last both ways', () => {
        harness.rows = [
            leverRow({ deltaLossProbability: null }),
            leverRow({
                deltaLossProbability: 0.05,
                deltaMonthlyNet: 1000,
                kind: BankrollLeverKind.Risk,
                value: 300,
            }),
            leverRow({
                deltaLossProbability: -0.02,
                deltaMonthlyNet: 200,
                kind: BankrollLeverKind.TradesPerDay,
                value: 2,
            }),
        ];
        render();
        clickColumnHeader(container, 'Difference in net per month');
        expect(columnTexts(container, 'Difference in net per month')).toEqual([
            '$0',
            '+$200',
            '+$1,000',
        ]);
        clickColumnHeader(container, 'Difference in chance of a loss');
        expect(
            columnTexts(container, 'Difference in chance of a loss').at(-1),
        ).toContain(missingValueText());
        clickColumnHeader(container, 'Difference in chance of a loss');
        expect(
            columnTexts(container, 'Difference in chance of a loss'),
        ).toEqual([
            '+5 points',
            '-2 points',
            expect.stringContaining(missingValueText()),
        ]);
    });

    it('shows a missing value, not n/a text, for the loss-risk change when either loss risk is missing', () => {
        harness.rows = [
            leverRow({}),
            leverRow({
                deltaLossProbability: null,
                kind: BankrollLeverKind.RequestSize,
                lossRisk: null,
                value: 500,
            }),
        ];
        render();
        expect(
            rowCells('Amount per payout').filter((cell) =>
                cell.startsWith(missingValueText()),
            ),
        ).toHaveLength(2);
    });
});
