import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { buildSimInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorSimInputs';
import PayoutCountChartView from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/charts/PayoutCountChartView';
import { type SimOutputs, simulate } from '~/lib/prop-calculator';

describe('the payouts per funded account chart of the simulator (F-V8, PT-61b)', () => {
    let container: HTMLDivElement;
    let root: Root;
    const result = simulate(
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

    function render(outputs: SimOutputs): void {
        act(() => {
            root.render(<PayoutCountChartView result={outputs} />);
        });
    }

    it('shows the distribution when the run has funded accounts', () => {
        expect(result.fundedPayoutCountDistribution.length).toBeGreaterThan(0);
        render(result);
        expect(
            container.querySelector(
                '.app-prop-calculator__accounts-passed-chart',
            ),
        ).not.toBeNull();
    });

    it('says so when no simulated account got funded', () => {
        render({ ...result, fundedPayoutCountDistribution: [] });
        expect(container.textContent).toContain(
            'No simulated account got funded',
        );
    });
});
