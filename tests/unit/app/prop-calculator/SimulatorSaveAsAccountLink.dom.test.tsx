import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SimulatorView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/simulator/SimulatorView';
import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { accountPrefillHref } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountPrefill';
import { NO_PLAN_OPT_INS, type PlanOptIns } from '~/lib/prop-calculator';
import { routes } from '~/lib/site/routes';

interface SimulatorHarness {
    isVisitor: boolean;
    planOptIns: PlanOptIns;
}

const harness = vi.hoisted((): SimulatorHarness => ({
    isVisitor: false,
    planOptIns: { takesFundedReset: false, takesOneTimeEarlyWithdrawal: false },
}));

vi.mock('next/dynamic', () => ({ default: () => renderNothing }));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading',
    () => ({
        ToolPageHeading: ({ extraAction }: { extraAction?: ReactNode }) =>
            extraAction,
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorInputsForm',
    () => ({
        CalculatorInputsForm: () => null,
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ChartPanel',
    () => ({
        default: () => null,
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/value/ValueChainCard',
    () => ({
        ValueChainCard: () => null,
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/value/FundedValueCard',
    () => ({ FundedValueCard: () => null }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({
        useBaseResult: () => ({ error: null, isPending: false, result: null }),
        useCalculatorActions: () => ({}),
        useCalculatorInputs: () => ({
            planOptIns: harness.planOptIns,
            simInputs: {},
            state: defaultCalculatorState(),
        }),
        useLabSlots: () => ({ chartType: 'days-to-pass', pinned: null }),
    }),
);

vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({
        data: harness.isVisitor ? null : { user: { id: 'user-1' } },
        error: null,
        isPending: false,
    }),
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

function renderNothing(): null {
    return null;
}

describe('the simulator Save as account link', () => {
    let container: HTMLDivElement;
    let root: Root;

    function link(): HTMLAnchorElement | undefined {
        return [...container.querySelectorAll('a')].find((anchor) =>
            anchor.textContent.includes('Add as account'),
        );
    }

    function render() {
        act(() => {
            root.render(<SimulatorView />);
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.isVisitor = false;
        harness.planOptIns = NO_PLAN_OPT_INS;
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

    it('is labelled Save as account and points at the new account form prefilled from the page state', () => {
        render();
        const state = defaultCalculatorState();
        const anchor = link();
        expect(anchor).toBeDefined();
        expect(anchor?.textContent.trim()).toBe('Add as account');
        expect(anchor?.getAttribute('href')).toBe(
            accountPrefillHref(state.firm.id, state.plan, NO_PLAN_OPT_INS),
        );
        expect(
            anchor
                ?.getAttribute('href')
                ?.startsWith(routes.propCalculator.accounts.new),
        ).toBe(true);
    });

    it('tells a visitor to log in before it sends them to the login page', () => {
        harness.isVisitor = true;
        render();
        expect(container.querySelector('a')?.textContent.trim()).toBe(
            'Log in to add as account',
        );
    });

    it('carries the plan opt-ins the page is calculating with', () => {
        const optIns: PlanOptIns = {
            takesFundedReset: true,
            takesOneTimeEarlyWithdrawal: true,
        };
        harness.planOptIns = optIns;
        render();
        const state = defaultCalculatorState();
        expect(link()?.getAttribute('href')).toBe(
            accountPrefillHref(state.firm.id, state.plan, optIns),
        );
    });
});
