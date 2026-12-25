import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SimulatorView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/simulator/SimulatorView';
import { ToolsRequestKind } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import {
    DEFAULT_RULEBOOK,
    type RulebookParameters,
} from '~/lib/prop-calculator/advisor';

import { FakeWorker } from './toolsWorkerFixtures';

interface PostedRequest {
    readonly kind: ToolsRequestKind;
    readonly spec: { readonly rulebook: RulebookParameters };
}

const harness = vi.hoisted((): { rulebook: unknown } => ({
    rulebook: undefined,
}));

const OWN_RULEBOOK: RulebookParameters = {
    ...DEFAULT_RULEBOOK,
    payout: { ...DEFAULT_RULEBOOK.payout, requestCents: 100_000 },
};
const SETTLED_MS = 2000;

vi.mock('next/dynamic', () => ({ default: () => renderNothing }));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading',
    () => ({ ToolPageHeading: () => null }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorInputsForm',
    () => ({ CalculatorInputsForm: () => null }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    async () => {
        const { defaultCalculatorState: defaults } =
            await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer');
        const inputs = {
            planOptIns: {
                takesFundedReset: false,
                takesOneTimeEarlyWithdrawal: false,
            },
            simInputs: {},
            state: defaults(),
        };
        return {
            useBaseResult: () => ({
                error: null,
                isPending: false,
                result: null,
            }),
            useCalculatorActions: () => ({}),
            useCalculatorInputs: () => inputs,
            useLabSlots: () => ({ chartType: 'days-to-pass', pinned: null }),
        };
    },
);

vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({
        data: { user: { id: 'user-a' } },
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
                    get: {
                        query: () => ({
                            data: harness.rulebook,
                            isError: false,
                        }),
                    },
                },
            },
        },
    });
});

function postedRequests(): PostedRequest[] {
    return FakeWorker.instances.flatMap(
        (worker) => worker.posted as PostedRequest[],
    );
}

function renderNothing(): null {
    return null;
}

describe('the value cards of the simulator', () => {
    let container: HTMLDivElement;
    let root: Root;

    function renderSettled(): void {
        act(() => root.render(<SimulatorView />));
        act(() => {
            vi.advanceTimersByTime(SETTLED_MS);
        });
    }

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        FakeWorker.instances = [];
        vi.stubGlobal('Worker', FakeWorker);
        harness.rulebook = undefined;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('calculates no value from the standard rules while your own rulebook is loading', () => {
        renderSettled();
        expect(postedRequests()).toEqual([]);

        harness.rulebook = OWN_RULEBOOK;
        renderSettled();
        const posted = postedRequests();
        expect(posted).toHaveLength(2);
        expect(new Set(posted.map(({ kind }) => kind))).toEqual(
            new Set([
                ToolsRequestKind.FundedValueEstimate,
                ToolsRequestKind.ValueChain,
            ]),
        );
        for (const { spec } of posted) {
            expect(spec.rulebook.payout.requestCents).toBe(100_000);
        }
    });
});
