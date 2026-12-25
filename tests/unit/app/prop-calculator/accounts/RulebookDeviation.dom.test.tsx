import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TradingPlanSourceKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rulebook/rulebookFromTradingPlan';
import { RulebookView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rulebook/RulebookView';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { fraction } from '~/lib/prop-calculator';
import {
    DEFAULT_RULEBOOK,
    type RulebookParameters,
} from '~/lib/prop-calculator/advisor';

interface FakeRulebookQuery {
    data: unknown;
    error: Error | null;
    isError: boolean;
    isPending: boolean;
    isSuccess: boolean;
}

const harness = vi.hoisted(() => {
    const rulebookQuery: FakeRulebookQuery = {
        data: undefined,
        error: null,
        isError: false,
        isPending: false,
        isSuccess: true,
    };
    return { rulebookQuery };
});

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/accounts/rulebook',
    useRouter: () => ({ replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                rulebook: {
                    get: { query: () => harness.rulebookQuery },
                    reset: {
                        mutation: () => ({
                            isPending: false,
                            mutateAsync: vi.fn(),
                        }),
                    },
                    upsert: {
                        mutation: () => ({
                            isPending: false,
                            mutateAsync: vi.fn(),
                        }),
                    },
                },
            },
            queryClient: () => ({
                propAccounts: {
                    invalidate: vi.fn(() => Promise.resolve()),
                },
            }),
        },
    });
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rulebook/useMeasuredHazards',
    () => ({
        useMeasuredHazards: () => ({
            failed: false,
            measured: {},
            pending: false,
            unavailable: {},
        }),
    }),
);

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const DEVIATING_RULEBOOK: RulebookParameters = {
    ...DEFAULT_RULEBOOK,
    execution: { maxTradesPerWindow: 2 },
    funded: {
        ...DEFAULT_RULEBOOK.funded,
        riskCents: 30_000,
        takeProfitCents: 60_000,
    },
};

function stored(rulebook: RulebookParameters) {
    harness.rulebookQuery = {
        data: rulebook,
        error: null,
        isError: false,
        isPending: false,
        isSuccess: true,
    };
}

describe('the rulebook deviation card (F-144)', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render() {
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <RulebookView
                        title="Rulebook"
                        tradingPlan={{ kind: TradingPlanSourceKind.Missing }}
                    />
                </NavigationBlockerProvider>,
            );
        });
    }

    function deviationCard(): Element | undefined {
        return (
            [...container.querySelectorAll('h2')]
                .find(
                    (title) =>
                        title.textContent ===
                        'Different from the standard rules',
                )
                ?.closest('[data-slot="card"]') ?? undefined
        );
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
        vi.unstubAllGlobals();
    });

    it('lists every setting that differs with its own and its standard value', () => {
        stored(DEVIATING_RULEBOOK);
        render();
        expect(
            [...(deviationCard()?.querySelectorAll('li') ?? [])].map(
                (item) => item.textContent,
            ),
        ).toEqual([
            'Trades per window, at most2, standard 1',
            'Risk per trade$300, standard $250',
            'Take profit per trade$600, standard $500',
        ]);
    });

    it('opens the setting on its own tab', async () => {
        stored({
            ...DEFAULT_RULEBOOK,
            live: {
                cushionPercent: {
                    ...DEFAULT_RULEBOOK.live.cushionPercent,
                    preLock: fraction(0.07),
                },
            },
        });
        render();
        const link = deviationCard()?.querySelector('button');
        await act(async () => {
            link?.click();
            await Promise.resolve();
        });
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 50));
        });
        expect(
            container.querySelector('[role="tab"][data-state="active"]')
                ?.textContent,
        ).toBe('Live');
        expect(document.activeElement).toHaveProperty('value', '7');
    });

    it('leaves the card out when nothing differs', () => {
        stored(DEFAULT_RULEBOOK);
        render();
        expect(deviationCard()).toBeUndefined();
    });
});
