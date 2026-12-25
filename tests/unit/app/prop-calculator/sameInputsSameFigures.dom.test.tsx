import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useDebouncedSimulation',
    () => ({
        useDebouncedComputation: (
            _id: unknown,
            _key: unknown,
            _debounceMs: unknown,
            compute: () => unknown,
        ) => ({ error: null, pending: false, result: compute() }),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useOpenInSimulator',
    () => ({
        openInSimulatorColumn: () => ({
            cell: () => null,
            header: '',
            id: 'open',
        }),
        useOpenInSimulator: () => vi.fn(),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({
        ObjectiveQueryFailure: {},
        useCalculatorActions: () => ({}),
        useCalculatorInputs: () => ({
            state: { ...defaultCalculatorState(), trials: PAGE_TRIALS },
        }),
        useObjectiveChoice: () => ({
            automaticBasis: null,
            queryFailure: null,
        }),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollVariant',
    () => ({
        useBankrollVariant: () => ({
            rulebook: DEFAULT_RULEBOOK,
            rulebookSource: RulebookSource.DefaultSignedOut,
            variant: null,
        }),
    }),
);

import { RulebookSource } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/rulebookSource';
import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { buildSimInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorSimInputs';
import FirmComparisonTable from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/FirmComparisonTable';
import OptimalRiskTable from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/OptimalRiskTable';
import PlanComparisonTable from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/PlanComparisonTable';
import RuleStressTestPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/RuleStressTestPanel';
import SensitivityHeatmap from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/SensitivityHeatmap';
import { formatCurrency } from '~/lib/format';
import { simulate } from '~/lib/prop-calculator';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';

const PAGE_TRIALS = 700;
const NO_OPT_INS = {
    takesFundedReset: false,
    takesOneTimeEarlyWithdrawal: false,
};

describe('the same inputs give the same figures on every page', () => {
    const state = { ...defaultCalculatorState(), trials: PAGE_TRIALS };
    const baseInputs = buildSimInputs(state);
    const base = simulate(baseInputs);
    const monthlyNet = formatCurrency(base.expectedMonthlyNet);
    const evalPass = String(Math.round(base.evalPassProbability * 100));
    let container: HTMLDivElement;
    let root: Root;

    function rowsWith(element: ReactNode): string[] {
        act(() => {
            root.render(element);
        });
        return [...container.querySelectorAll(':scope tbody tr')].map(
            (row) => row.textContent,
        );
    }

    function outlined(metric: string): string | undefined {
        return container.querySelector(
            `:scope .app-prop-calculator__sensitivity-${metric} .outline-2`,
        )?.textContent;
    }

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
    });

    it('in the plan comparison', () => {
        const rows = rowsWith(
            <PlanComparisonTable
                activePlan={state.plan}
                baseInputs={baseInputs}
                firm={state.firm}
                planOptIns={NO_OPT_INS}
            />,
        );
        expect(rows.find((row) => row.startsWith(state.plan.label))).toContain(
            monthlyNet,
        );
    });

    it('in the firm comparison', () => {
        const rows = rowsWith(
            <FirmComparisonTable
                activeFirmId={state.firm.id}
                baseInputs={baseInputs}
                firms={[state.firm]}
                planOptIns={NO_OPT_INS}
                targetAccountSize={state.plan.accountSize}
            />,
        );
        const [row = ''] = rows;
        expect(row).toContain(state.plan.label);
        expect(row).toContain(monthlyNet);
    });

    it('in the row of the current risk', () => {
        const rows = rowsWith(
            <OptimalRiskTable
                baseInputs={baseInputs}
                currentRiskPercent={0.5}
                plan={state.plan}
            />,
        );
        expect(rows.find((row) => row.startsWith('$250'))).toContain(
            monthlyNet,
        );
    });

    it('in the baseline of the rule stress test', () => {
        const [baseline] = rowsWith(
            <RuleStressTestPanel baseInputs={baseInputs} />,
        );
        expect(baseline).toContain(monthlyNet);
    });

    it('in the outlined square of the heatmap', () => {
        rowsWith(
            <SensitivityHeatmap
                baseInputs={baseInputs}
                currentRR={state.rrRatio}
                currentWinrate={state.winrate}
            />,
        );
        expect(outlined('net')).toBe(monthlyNet);
        expect(outlined('eval-pass')).toBe(`${evalPass}%`);
    });
});
