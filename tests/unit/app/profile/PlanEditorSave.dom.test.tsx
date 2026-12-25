import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { TradingPlanRow } from '~/lib/trading/types';

import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { DEFAULT_PLAN } from '~/lib/trading/defaults';

import { typeInto } from '../../components/formDialog';

const UNSAVED = 'Unsaved changes';
const FAILURE = 'The plan could not be saved. Your changes are still here.';

const harness = vi.hoisted(() => ({
    query: 'plan=00000000-0000-4000-8000-000000000001',
    update: vi.fn<() => Promise<void>>(),
}));
const toasts = vi.hoisted(() => ({ error: vi.fn(), success: vi.fn() }));

vi.mock('sonner', () => ({ toast: toasts }));
vi.mock('next/navigation', () => ({
    unstable_rethrow: vi.fn(),
    usePathname: () => '/profile/trading-plans',
    useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(harness.query),
}));
vi.mock('~/lib/trading/actions', () => ({
    updateTradingPlan: harness.update,
}));

const { TradingPlanTab } =
    await import('~/app/[locale]/(dashboard)/profile/_components/TradingPlanTab');

function isLeavingBlocked(): boolean {
    const event = new Event('beforeunload', { cancelable: true });
    dispatchEvent(event);
    return event.defaultPrevented;
}

function planRow(name: string, updatedAt: string): TradingPlanRow {
    return {
        config: DEFAULT_PLAN,
        createdAt: new Date('2026-10-15T00:00:00Z'),
        id: '00000000-0000-4000-8000-000000000001',
        isActive: true,
        name,
        sortOrder: 0,
        updatedAt: new Date(updatedAt),
        userId: 'trader',
    };
}

function settle(): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, 0);
    });
}

describe('saving a trading plan', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(plan: TradingPlanRow) {
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <TradingPlanTab
                        description=""
                        plans={[plan]}
                        title="Trading plans"
                    />
                </NavigationBlockerProvider>,
            );
        });
    }

    function nameField(): HTMLInputElement {
        const field =
            container.querySelector<HTMLInputElement>('input[name="name"]');
        if (field === null) throw new Error('no plan name field');
        return field;
    }

    async function save() {
        await act(async () => {
            container
                .querySelector('form')
                ?.dispatchEvent(
                    new Event('submit', { bubbles: true, cancelable: true }),
                );
            await vi.waitFor(() => {
                expect(harness.update).toHaveBeenCalledOnce();
            });
            await settle();
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.clearAllMocks();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        render(planRow('Plan', '2026-10-15T00:00:00Z'));
        typeInto(nameField(), 'Winter plan');
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('stays unsaved while the save runs', async () => {
        const pending = Promise.withResolvers<undefined>();
        harness.update.mockReturnValue(pending.promise);
        await save();
        expect(container.textContent).toContain(UNSAVED);
        expect(isLeavingBlocked()).toBe(true);
        await act(async () => {
            pending.resolve(undefined);
            await settle();
        });
    });

    it('keeps the edits and says so when the save fails', async () => {
        harness.update.mockRejectedValue(new Error('down'));
        await save();
        expect(toasts.error).toHaveBeenCalledWith(FAILURE);
        expect(nameField().value).toBe('Winter plan');
        expect(container.textContent).toContain(UNSAVED);
        expect(isLeavingBlocked()).toBe(true);
    });

    it('is clean once the saved plan has arrived', () => {
        render(planRow('Winter plan', '2026-10-16T00:00:00Z'));
        expect(nameField().value).toBe('Winter plan');
        expect(container.textContent).not.toContain(UNSAVED);
        expect(isLeavingBlocked()).toBe(false);
    });

    it('says that the name of a window is too long instead of doing nothing', async () => {
        const label = container.querySelector<HTMLInputElement>(
            'input[aria-label="Window name"]',
        );
        if (label === null) throw new Error('no window name field');
        typeInto(label, 'x'.repeat(65));
        await act(async () => {
            container
                .querySelector('form')
                ?.dispatchEvent(
                    new Event('submit', { bubbles: true, cancelable: true }),
                );
            await settle();
        });
        expect(harness.update).not.toHaveBeenCalled();
        expect(label.getAttribute('aria-invalid')).toBe('true');
        expect(
            container.querySelector('[role="alert"]')?.textContent,
        ).toContain('64');
    });

    it('keeps an emptied amount empty and asks for a number instead of saving 0', async () => {
        const risk = container.querySelector<HTMLInputElement>(
            'input[name="config.risk.fundedDollars"]',
        );
        if (risk === null) throw new Error('no risk field');
        typeInto(risk, '');
        expect(risk.value).toBe('');
        await act(async () => {
            container
                .querySelector('form')
                ?.dispatchEvent(
                    new Event('submit', { bubbles: true, cancelable: true }),
                );
            await settle();
        });
        expect(harness.update).not.toHaveBeenCalled();
        expect(risk.getAttribute('aria-invalid')).toBe('true');
        expect(container.querySelector('[role="alert"]')).not.toBeNull();
    });
});
