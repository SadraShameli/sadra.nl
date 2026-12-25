import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { FundedSweepResult } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/fundedSweepWorkerMessages';
import type * as PropCalculatorModule from '~/lib/prop-calculator';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { type CalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';
import { WorkerTaskPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/workerTaskState';
import { SizingObjective } from '~/lib/prop-calculator/advisor';

import { flatLabel } from '../../../stubs/fundedCandidateLabels';

const sessionMock = vi.fn(() => ({
    data: null as null | { user: { id: string } },
    error: null,
    isPending: false,
}));

vi.mock('~/lib/auth/client', () => ({
    useSession: () => sessionMock(),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                rulebook: {
                    get: { query: () => ({ data: undefined }) },
                },
            },
        },
    });
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading',
    () => ({
        ToolPageHeading: renderNothing,
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/InputsSummary',
    () => ({
        InputsSummary: renderNothing,
    }),
);

const currentState = vi.hoisted(() => ({
    state: null as CalculatorState | null,
}));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({
        useCalculatorInputs: () => ({ state: currentState.state }),
    }),
);

const sweepBox = vi.hoisted(() => ({
    result: null as FundedSweepResult | null,
}));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/fundedOptimizer/useFundedSweep',
    () => ({
        useFundedSweep: () =>
            sweepBox.result === null
                ? {
                      phase: WorkerTaskPhase.Running,
                      progress: null,
                      reason: null,
                      result: null,
                  }
                : {
                      phase: WorkerTaskPhase.Done,
                      progress: null,
                      reason: null,
                      result: sweepBox.result,
                  },
    }),
);

function renderNothing(): null {
    return null;
}

const { findFirm, FirmId, serializePlanId } =
    await import('~/lib/prop-calculator');
const { FundedCandidateBuildKind } =
    await import('~/lib/prop-calculator/optimize');
const { simulate } = await import('~/lib/prop-calculator/simulator');
const { TopStepVariant } = await import('~/lib/prop-calculator/core');
const { FundedOptimizerView } =
    await import('~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/funded-optimizer/FundedOptimizerView');

function requirePlan(
    value: null | PropCalculatorModule.Plan | undefined,
    message: string,
): PropCalculatorModule.Plan {
    if (value === null || value === undefined) throw new Error(message);
    return value;
}

function stateWith(patch: Partial<CalculatorState>): CalculatorState {
    return { ...defaultCalculatorState(), ...patch };
}

function topStepPlan(): PropCalculatorModule.Plan {
    return requirePlan(
        findFirm(FirmId.TopStep)?.findPlanBySerial(
            serializePlanId({
                accountSize: 50_000,
                firm: FirmId.TopStep,
                variant: TopStepVariant.StandardStandard,
            }),
        ),
        'expected the TopStep 50K Standard/Standard plan to resolve',
    );
}

describe('FundedOptimizerView follows and names the shared objective (PT-83, F-V15)', () => {
    let container: HTMLDivElement;
    let root: Root;
    const swept = stateWith({ plan: topStepPlan(), trials: 20 });
    const sweptOutputs = simulate({
        fundedHorizonDays: 20,
        maxEvalDays: 20,
        plan: topStepPlan(),
        riskPerTrade: 250,
        rrRatio: 2,
        seed: 1,
        tradesPerDay: 4,
        trials: 20,
        winrate: 0.5,
    });
    const sweep: FundedSweepResult = {
        flatsBelowOneContract: [],
        kind: FundedCandidateBuildKind.Built,
        placedFlats: [],
        rows: [
            [301, 300, 100],
            [103, 100, 300],
            [202, 200, 200],
        ].map(([amount, monthly, cycle]) => ({
            candidate: { label: flatLabel(Number(amount)), overrides: {} },
            out: {
                ...sweptOutputs,
                expectedMonthlyNet: Number(monthly),
                expectedNet: Number(cycle),
            },
        })),
    };
    const monthlyOrder = ['Fixed $301', 'Fixed $202', 'Fixed $103'];
    const cycleOrder = ['Fixed $103', 'Fixed $202', 'Fixed $301'];

    function renderView(objective: SizingObjective): void {
        currentState.state = { ...swept, objective };
        act(() => {
            root.render(<FundedOptimizerView />);
        });
    }

    function shownLabels(): string[] {
        return [...container.querySelectorAll(':scope tbody tr')].map(
            (row) =>
                row.querySelector(':scope th[scope="row"]')?.textContent ?? '',
        );
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        sessionMock.mockReturnValue({
            data: null,
            error: null,
            isPending: false,
        });
        sweepBox.result = sweep;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        currentState.state = null;
        sweepBox.result = null;
        vi.unstubAllGlobals();
    });

    it('sorts by monthly net under MonthlyNet', () => {
        renderView(SizingObjective.MonthlyNet);
        expect(shownLabels()).toStrictEqual(monthlyOrder);
    });

    it('sorts by cycle net under CycleCash', () => {
        renderView(SizingObjective.CycleCash);
        expect(shownLabels()).toStrictEqual(cycleOrder);
    });

    it('keeps monthly net under RuinFirst', () => {
        renderView(SizingObjective.RuinFirst);
        expect(shownLabels()).toStrictEqual(monthlyOrder);
    });

    it('offers no choice of order: the headings sort, and a choice that changes nothing is left out', () => {
        renderView(SizingObjective.RuinFirst);
        expect(container.querySelector('[role="combobox"]')).toBeNull();
        expect(container.textContent).not.toContain('Survive first');
    });

    it('says so when every row loses money, and stays silent when one earns', () => {
        renderView(SizingObjective.MonthlyNet);
        const warning = 'Every row loses money with these inputs.';
        expect(container.textContent).not.toContain(warning);
        sweepBox.result = {
            ...sweep,
            rows: sweep.rows.map((row) => ({
                ...row,
                out: { ...row.out, expectedMonthlyNet: -10 },
            })),
        };
        renderView(SizingObjective.MonthlyNet);
        expect(container.textContent).toContain(warning);
    });
});
