import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { NO_PLAN_OPT_INS } from '~/lib/prop-calculator';

const harness = vi.hoisted(() => {
    const idle = { mutation: () => ({ isPending: false }) };
    const state = { data: undefined as unknown };
    return {
        failed: {
            query: () => ({
                data: state.data,
                error: { message: 'down' },
                isError: true,
                isPending: false,
                refetch: vi.fn(),
            }),
        },
        idle,
        state,
    };
});

vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }),
}));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    const { failed, idle } = harness;
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                account: { create: idle, list: failed, update: idle },
                copyGroup: { list: failed },
                externalFirm: { create: idle, list: failed },
                round: { list: failed },
                snapshot: { create: idle },
            },
            queryClient: () => ({}),
        },
    });
});

const { AccountCreator } =
    await import('~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountForm');

describe('the account form whose choices failed', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(data: unknown) {
        harness.state.data = data;
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <AccountCreator
                        initialFirm={null}
                        initialOptIns={NO_PLAN_OPT_INS}
                        initialPlan={null}
                    />
                </NavigationBlockerProvider>,
            );
        });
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
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('names every list that could not be loaded', () => {
        render(undefined);
        for (const noun of [
            'your accounts',
            'your copy groups',
            'your rounds',
        ]) {
            expect(container.textContent).toContain(`Could not load ${noun}.`);
        }
        expect(container.textContent).toContain(
            'Your firms could not be loaded',
        );
    });

    it('calls loaded lists out of date, not missing', () => {
        render([]);
        expect(container.textContent).toContain(
            'Could not refresh your copy groups.',
        );
        expect(container.textContent).toContain(
            'The firm list could not be refreshed',
        );
        expect(container.textContent).not.toContain('could not be loaded');
    });
});
