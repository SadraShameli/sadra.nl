import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import CashFlowPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CashFlowPanel';
import { buildSimInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCalculator';
import { simulationJobs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/simulationJobs';

const asked = vi.hoisted(() => ({ inputs: [] as unknown[] }));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/runSimulation',
    () => ({
        runSimulation: (_signal: unknown, _job: unknown, input: unknown) => {
            asked.inputs.push(input);
            return new Promise(() => undefined);
        },
    }),
);

describe('the chance of a day without a trade in cash flow', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        asked.inputs.length = 0;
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

    async function render(node: ReactNode): Promise<void> {
        act(() => root.render(node));
        for (let round = 0; round < 2; round++) {
            await act(async () => {
                await vi.runOnlyPendingTimersAsync();
            });
        }
    }

    it('is part of the calculation, and a new chance asks for a new one', async () => {
        for (const idleDayProbability of [0, 0.5]) {
            const state = {
                ...defaultCalculatorState(),
                idleDayProbability,
            };
            await render(
                <CashFlowPanel
                    baseInputs={buildSimInputs(state)}
                    firmDisplayName={state.firm.displayName}
                    maxAccounts={2}
                />,
            );
            expect(asked.inputs.at(-1)).toMatchObject({
                inputs: { idleDayProbability },
            });
        }
        expect(asked.inputs).toHaveLength(2);
        const [everyDay, halfTheDays] = asked.inputs.map((input) =>
            simulationJobs.cashFlow(
                input as Parameters<typeof simulationJobs.cashFlow>[0],
            ),
        );
        expect(halfTheDays?.payoutP50).not.toEqual(everyDay?.payoutP50);
    });
});
