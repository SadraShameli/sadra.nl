import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type * as UseToolsWorkerModule from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';

import { type BankrollFields } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollFields';
import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import {
    ToolsRequestKind,
    type ToolsWorkerRequest,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';

import { hasComputingIndicator } from '../computingIndicator';
import { statStripValue } from '../statStripValue';
import { CardWithFields } from './CardWithFields';

const harness = vi.hoisted(() => ({ requests: [] as unknown[] }));

vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({ data: null, error: null, isPending: false }),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    const missing = { query: () => ({ data: undefined }) };
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                bankroll: { summary: missing },
                rulebook: { get: missing },
            },
        },
    });
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({
        useCalculatorInputs: () => ({ state: STATE }),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker',
    async (importOriginal) => {
        const React = await import('react');
        const { ToolsWorkerPhase } =
            await importOriginal<typeof UseToolsWorkerModule>();
        const { computeToolsResult } =
            await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorker');
        return {
            ToolsWorkerPhase,
            useToolsWorker: () => {
                const [state, setState] = React.useState<unknown>({
                    phase: ToolsWorkerPhase.Idle,
                });
                return {
                    cancel: vi.fn(),
                    run: (request: unknown) => {
                        harness.requests.push(request);
                        setState({
                            phase: ToolsWorkerPhase.Succeeded,
                            result: computeToolsResult(request),
                        });
                    },
                    state,
                };
            },
        };
    },
);

const STATE = {
    ...defaultCalculatorState(),
    evalDiscountPercent: 50,
    trials: 200,
    winrate: 0.45,
};

const { SetupCard } =
    await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/SetupCard');
const { BatchCard } =
    await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/BatchCard');

function BothCards({ fields }: { readonly fields: BankrollFields }) {
    return (
        <>
            <div id="first">
                <SetupCard fields={fields} />
            </div>
            <div id="fixed">
                <BatchCard
                    fields={{
                        ...fields,
                        values: { ...fields.values, attempts: 10 },
                    }}
                />
            </div>
        </>
    );
}

function requestOf<K extends ToolsRequestKind>(kind: K) {
    const requests = harness.requests as ToolsWorkerRequest[];
    return requests.find(
        (request): request is Extract<ToolsWorkerRequest, { kind: K }> =>
            request.kind === kind,
    );
}

describe('the first bankroll card', () => {
    let root: Root;
    let container: HTMLElement;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.requests = [];
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    function part(id: string): HTMLElement {
        const element = container.querySelector(`#${id}`);
        if (!(element instanceof HTMLElement)) throw new Error(`no ${id}`);
        return element;
    }

    function render(bankroll: number): void {
        act(() => {
            root.render(
                <CardWithFields
                    card={BothCards}
                    query={`bkb=${String(bankroll)}`}
                />,
            );
        });
    }

    it('simulates the same variant and shows the same chance of a loss as a fixed number of attempts', () => {
        render(50);
        const cost = Number(
            statStripValue(part('first'), 'Attempt cost')?.textContent.replace(
                '$',
                '',
            ),
        );
        act(() => root.unmount());
        root = createRoot(container);
        render(Math.round(cost * 10.5));

        const first = requestOf(ToolsRequestKind.AttemptOutcomes)?.variant;
        expect(first).toBeDefined();
        expect(first).toEqual(requestOf(ToolsRequestKind.Batch)?.variant);
        expect(first?.discounts?.evalPercent).toBe(50);
        const shown = statStripValue(
            part('first'),
            'Chance of a loss after 10 attempts',
        )?.textContent;
        expect(shown).toMatch(/%/);
        expect(
            [...part('fixed').querySelectorAll('dd')].map(
                (value) => value.textContent,
            ),
        ).toContain(shown);
    });

    it('stops calculating when the bankroll does not buy one attempt', () => {
        render(50);
        expect(
            statStripValue(part('first'), 'Attempts you can buy')?.textContent,
        ).toBe('0');
        expect(hasComputingIndicator(part('first'))).toBe(false);
        expect(requestOf(ToolsRequestKind.DistributionBatch)).toBeUndefined();
    });
});
