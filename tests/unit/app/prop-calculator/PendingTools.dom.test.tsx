import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AnalysisView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/analysis/AnalysisView';
import { BankrollView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/bankroll/BankrollView';
import { CashFlowView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/cash-flow/CashFlowView';
import { CompareView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/compare/CompareView';
import { FundedOptimizerView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/funded-optimizer/FundedOptimizerView';
import { LadderLabView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/ladder-lab/LadderLabView';
import { PayoutPlannerView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/payout-planner/PayoutPlannerView';
import { PlannerView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/planner/PlannerView';
import { PositionSizeView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/position-size/PositionSizeView';
import { SimulatorView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/simulator/SimulatorView';
import { SizingView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/sizing/SizingView';
import { StrategyLabView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/strategy-lab/StrategyLabView';
import { PendingCalculator } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/PendingCalculator';

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/simulator',
    useRouter: () => ({ replace: vi.fn() }),
    useSearchParams: () => {
        throw new Error('a pending tool must not read the address');
    },
}));

vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({ data: null, error: null, isPending: true }),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const waiting = { data: undefined, isPending: true };
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                bankroll: { summary: { query: () => waiting } },
                rulebook: { get: { query: () => waiting } },
            },
        },
    });
});

const TOOLS: readonly [string, () => ReactNode, readonly string[]][] = [
    [
        'simulator',
        SimulatorView,
        [
            'Simulator',
            'Results',
            'Charts',
            'Cost and return per attempt',
            'Value per step',
            'Value of a funded account',
        ],
    ],
    [
        'analysis',
        AnalysisView,
        [
            'Analysis',
            'Key figures',
            'Your strategy',
            'When it goes really wrong',
            'When the rules get stricter',
        ],
    ],
    [
        'sizing',
        SizingView,
        ['Sizing', 'Best risk per trade', 'Try another take profit'],
    ],
    ['compare', CompareView, ['Compare', 'Plans', 'Firms']],
    ['cash flow', CashFlowView, ['Cash flow', 'Net over time']],
    ['planner', PlannerView, ['Multi-firm planner', 'Your firms']],
    ['strategy lab', StrategyLabView, ['Strategy lab']],
    ['funded optimizer', FundedOptimizerView, ['Funded optimizer']],
    [
        'payout planner',
        PayoutPlannerView,
        [
            'Payout planner',
            'Can you ask for a payout?',
            'Payout amounts compared',
            'What is used',
        ],
    ],
    ['position size', PositionSizeView, ['Position size']],
    [
        'bankroll',
        BankrollView,
        ['Bankroll', 'Your bankroll', 'Your bankroll month by month'],
    ],
    ['ladder lab', LadderLabView, ['Ladder lab', 'Search ladders']],
];
const RESERVED_TEXT: Readonly<Record<string, readonly string[]>> = {
    analysis: ['Break-even is at 33%'],
    bankroll: [
        'You lose money on average.',
        'your own chance and bankroll are shown here',
    ],
    'payout planner': ['Your own payout amount gives the highest net.'],
    simulator: [
        'With last payout',
        'Paid out per account with 5 accounts, usually',
        'Payouts per account with 5 accounts, usually',
    ],
    sizing: ['The star marks the risk that earns the most per month.'],
    'strategy lab': ['earns the most: $1,235 per month.'],
};
const WAITS_FOR_RUN = 'ladder lab';
const TOOLS_WITHOUT_VALUES = new Set(['planner', WAITS_FOR_RUN]);
const TOOLS_WITH_A_START_STATE = new Set([
    'bankroll',
    'planner',
    WAITS_FOR_RUN,
]);

describe('a prop calculator tool as its own loading screen', () => {
    let container: HTMLDivElement;
    let root: Root;
    const startedWorker = vi.fn();

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('Worker', startedWorker);
        startedWorker.mockReset();
        window.localStorage.clear();
        window.sessionStorage.clear();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it.each(TOOLS)(
        'shows the real %s page with held back values and starts nothing',
        async (name, View, headings) => {
            vi.useFakeTimers();
            const address = window.location.href;
            act(() => {
                root.render(
                    <QueryClientProvider client={new QueryClient()}>
                        <PendingCalculator>
                            <View />
                        </PendingCalculator>
                    </QueryClientProvider>,
                );
            });
            await act(async () => {
                await vi.advanceTimersByTimeAsync(2000);
            });

            const shown = [...container.querySelectorAll('h1, h2, h3')].map(
                (heading) => heading.textContent,
            );
            expect(shown).toEqual(expect.arrayContaining([...headings]));
            expect(
                container.querySelector('[data-slot="skeleton"]') === null,
            ).toBe(TOOLS_WITHOUT_VALUES.has(name));
            if (!TOOLS_WITH_A_START_STATE.has(name)) {
                expect(
                    container.querySelector('[data-slot="empty"]'),
                ).toBeNull();
            }
            const reserved = RESERVED_TEXT[name] ?? [];
            for (const text of reserved) {
                expect(container.textContent).toContain(text);
            }
            expect(startedWorker).not.toHaveBeenCalled();
            expect(window.location.href).toBe(address);
            expect(window.localStorage).toHaveLength(0);
            expect(window.sessionStorage).toHaveLength(0);
        },
    );
});
