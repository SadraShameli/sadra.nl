import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import CashFlowPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CashFlowPanel';
import { buildSimInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCalculator';

import { typeInto } from '../../components/formDialog';
import { hasComputingIndicator } from './computingIndicator';

vi.mock(
    import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCashFlowSimulation'),
    async (importOriginal) => ({
        ...(await importOriginal()),
        useCashFlowSimulation: () => ({
            effectiveTradesPerDay: 1,
            error: null,
            isTradesPerDayCapped: false,
            pending: true,
            result: null,
        }),
    }),
);

describe('CashFlowPanel on a phone', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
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
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    function horizonGroup(): HTMLElement {
        const group = container.querySelector<HTMLElement>(
            '[role="radiogroup"][aria-label="Period"]',
        );
        if (group === null) throw new Error('no horizon group');
        return group;
    }

    it('shows the one computing indicator and skeletons while the first run is in flight, not computing text notes', () => {
        const panel = container.querySelector('[aria-busy="true"]');
        expect(hasComputingIndicator(panel)).toBe(true);
        expect(container.textContent).not.toMatch(
            /computing…|Computing cash flow/,
        );
        expect(
            container.querySelectorAll('[data-slot="skeleton"]').length,
        ).toBeGreaterThan(1);
    });

    it('offers the four periods as equally wide joined buttons', () => {
        expect(
            [...horizonGroup().querySelectorAll('button')].map((pill) => [
                pill.textContent,
                pill.classList.contains('flex-1'),
            ]),
        ).toEqual([
            ['6 months', true],
            ['1 year', true],
            ['2 years', true],
            ['3 years', true],
        ]);
    });

    it('names the range when the number of accounts is impossible', () => {
        const accounts = container.querySelector<HTMLInputElement>(
            '#cash-flow-accounts',
        );
        if (accounts === null) throw new Error('no accounts field');
        typeInto(accounts, '99');
        expect(accounts.getAttribute('aria-invalid')).toBe('true');
        expect(container.querySelector('[role="alert"]')?.textContent).toBe(
            'Enter a whole number from 1 to 10.',
        );
        typeInto(accounts, '3');
        expect(container.querySelector('[role="alert"]')).toBeNull();
    });
});
