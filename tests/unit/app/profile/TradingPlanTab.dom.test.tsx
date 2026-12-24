import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { TradingPlanRow } from '~/lib/trading/types';

import { DEFAULT_PLAN } from '~/lib/trading/defaults';

import {
    cancelDialog,
    dialogField,
    typeInto,
} from '../../components/formDialog';
import {
    chooseRowAction,
    clickRowAction,
    confirmRowAction,
    isRowActionDisabled,
    openRowActions,
    rowActionLabels,
} from '../../components/rowActionsMenu';

const UPDATED = new Date('2026-10-01T09:00:00Z');

const harness = vi.hoisted(() => ({
    activated: [] as unknown[],
    cloned: [] as unknown[],
    deleted: [] as unknown[],
    query: '',
    replaced: [] as string[],
}));

const toasts = vi.hoisted(() => ({ error: vi.fn(), success: vi.fn() }));

vi.mock('sonner', () => ({ toast: toasts }));
vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/trading-plans',
    useRouter: () => ({
        replace: (href: string) => {
            harness.replaced.push(href);
        },
    }),
    useSearchParams: () => new URLSearchParams(harness.query),
}));
vi.mock('~/app/[locale]/(dashboard)/profile/_components/PlanEditor', () => ({
    PlanEditor: ({ plan }: { plan: { name: string } }) => (
        <p>Editor of {plan.name}</p>
    ),
}));
vi.mock(
    '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/DefaultTradingPlanSetup',
    () => ({ DefaultTradingPlanSetup: () => null }),
);
vi.mock('~/lib/trading/actions', () => ({
    cloneTradingPlan: (input: unknown) => {
        harness.cloned.push(input);
        return Promise.resolve();
    },
    createTradingPlan: () => Promise.resolve(),
    deleteTradingPlan: (input: unknown) => {
        harness.deleted.push(input);
        return Promise.resolve();
    },
    reorderTradingPlans: () => Promise.resolve(),
    setActiveTradingPlan: (input: unknown) => {
        harness.activated.push(input);
        return Promise.resolve();
    },
}));

const { DashboardPage } = await import('~/components/dashboard');
const { TradingPlanTab } =
    await import('~/app/[locale]/(dashboard)/profile/_components/TradingPlanTab');
const { NavigationBlockerProvider } =
    await import('~/components/NavigationBlocker');

function openNewPlan(): void {
    const trigger = [...document.querySelectorAll('button')].find(
        (button) => button.textContent === 'New plan',
    );
    act(() => trigger?.click());
}

function plan(id: string, name: string, isActive: boolean): TradingPlanRow {
    return {
        config: DEFAULT_PLAN,
        createdAt: UPDATED,
        id,
        isActive,
        name,
        sortOrder: 0,
        updatedAt: UPDATED,
        userId: 'trader',
    };
}

function settle(): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, 0);
    });
}

describe('TradingPlanTab row menu', () => {
    let container: HTMLDivElement;
    let root: Root;

    function renderPlans(plans: TradingPlanRow[]) {
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <DashboardPage description="" title="Trading plans">
                        <TradingPlanTab plans={plans} />
                    </DashboardPage>
                </NavigationBlockerProvider>,
            );
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.activated.length = 0;
        harness.cloned.length = 0;
        harness.deleted.length = 0;
        harness.replaced.length = 0;
        harness.query = '';
        vi.clearAllMocks();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('forgets the name of a new plan that was cancelled', () => {
        renderPlans([plan('plan-a', 'Funded', true)]);
        openNewPlan();
        typeInto(dialogField('Name'), 'Half typed');
        cancelDialog();
        openNewPlan();
        expect(dialogField('Name').value).toBe('');
    });

    it('offers activate only on inactive plans', async () => {
        renderPlans([
            plan('plan-a', 'Funded', true),
            plan('plan-b', 'Eval', false),
        ]);
        const activeRow = container.querySelector('[data-state="active"]');
        expect(activeRow?.textContent).toContain('Funded');

        openRowActions('Funded');
        expect(rowActionLabels()).toEqual(['Edit', 'Duplicate', 'Delete']);
        clickRowAction('Duplicate');
        await act(settle);
        expect(harness.cloned).toEqual([{ planId: 'plan-a' }]);

        openRowActions('Eval');
        expect(rowActionLabels()).toEqual([
            'Edit',
            'Activate',
            'Duplicate',
            'Delete',
        ]);
        clickRowAction('Activate');
        await act(settle);
        expect(harness.activated).toEqual([{ planId: 'plan-b' }]);
    });

    it('links every row to its own editor', () => {
        renderPlans([
            plan('plan-a', 'Funded', true),
            plan('plan-b', 'Eval', false),
        ]);
        const links = [
            ...container.querySelectorAll(':scope .app-profile__plan-row a'),
        ];
        expect(links.map((link) => link.getAttribute('href'))).toEqual([
            '/profile/trading-plans?plan=plan-a',
            '/profile/trading-plans?plan=plan-b',
        ]);
    });

    it('follows the plan in the address and offers a way back', () => {
        const plans = [
            plan('plan-a', 'Funded', true),
            plan('plan-b', 'Eval', false),
        ];
        renderPlans(plans);
        expect(container.textContent).toContain('New plan');

        harness.query = 'plan=plan-b';
        renderPlans([...plans]);
        expect(container.textContent).toContain('Editor of Eval');
        expect(container.textContent).toContain('All plans');
        expect(container.textContent).not.toContain('New plan');
        expect(container.querySelector('.app-profile__plan-row')).toBeNull();
    });

    it('shows the list when the address names an unknown plan', () => {
        harness.query = 'plan=gone';
        renderPlans([plan('plan-a', 'Funded', true)]);
        expect(
            container.querySelectorAll('.app-profile__plan-row'),
        ).toHaveLength(1);
    });

    it('toasts the same result again after the address was cleaned', () => {
        const plans = [plan('plan-a', 'Funded', true)];
        for (const query of [
            'plan=plan-a&success=plan_saved',
            'plan=plan-a',
            'plan=plan-a&success=plan_saved',
        ]) {
            harness.query = query;
            renderPlans([...plans]);
        }
        expect(toasts.success).toHaveBeenCalledTimes(2);
        expect(harness.replaced).toEqual([
            '/profile/trading-plans?plan=plan-a',
            '/profile/trading-plans?plan=plan-a',
        ]);
    });

    it('deletes a plan only after confirming and never the last one', async () => {
        renderPlans([
            plan('plan-a', 'Funded', true),
            plan('plan-b', 'Eval', false),
        ]);
        chooseRowAction('Eval', 'Delete');
        expect(harness.deleted).toEqual([]);
        confirmRowAction('Delete');
        await act(settle);
        expect(harness.deleted).toEqual([{ planId: 'plan-b' }]);

        renderPlans([plan('plan-a', 'Funded', true)]);
        openRowActions('Funded');
        expect(isRowActionDisabled('Delete')).toBe(true);
    });
});
