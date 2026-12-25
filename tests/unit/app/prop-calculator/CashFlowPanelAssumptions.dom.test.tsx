import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import CashFlowPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CashFlowPanel';
import { buildSimInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCalculator';
import { simulatePortfolioTimeline } from '~/lib/prop-calculator/portfolioTimeline';

import {
    TEST_ASSUMPTIONS,
    TEST_ASSUMPTIONS_TEXT,
} from '../../lib/prop-calculator/fixtures/projectionAssumptions';
import { infoText } from './infoPopover';

vi.mock(
    import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCashFlowSimulation'),
    async (importOriginal) => ({
        ...(await importOriginal()),
        useCashFlowSimulation: (inputs) => ({
            effectiveTradesPerDay: 1,
            error: null,
            isTradesPerDayCapped: false,
            pending: false,
            result: {
                ...simulatePortfolioTimeline({
                    ...inputs,
                    dayBudget: 21,
                    trials: 5,
                }),
                assumptions: TEST_ASSUMPTIONS,
            },
        }),
    }),
);

describe('CashFlowPanel with a result', () => {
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

    it('states what the projection assumes', () => {
        const state = defaultCalculatorState();
        act(() => {
            root.render(
                <CashFlowPanel
                    baseInputs={buildSimInputs(state)}
                    firmDisplayName={state.firm.displayName}
                    maxAccounts={state.firm.maxFundedAccounts(state.plan)}
                />,
            );
        });
        expect(infoText(container, 'Net over time')).toContain(
            TEST_ASSUMPTIONS_TEXT,
        );
        expect(infoText(container, 'Net over time')).toContain(
            '5 simulations of 5 accounts, 1 trade per day.',
        );
    });
});
