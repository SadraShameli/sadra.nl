import type * as Recharts from 'recharts';

import { act, cloneElement, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type * as UseToolsWorkerModule from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import {
    ToolsRequestKind,
    ToolsResponseKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { NOT_APPLICABLE } from '~/lib/format';
import {
    BankrollLeverKind,
    BankrollLeverLabel,
} from '~/lib/prop-calculator/economics';
import {
    PurchaseCostKind,
    PurchaseLimitKind,
    PurchaseOutlookKind,
    WaitingLimitKind,
} from '~/lib/prop-calculator/portfolioTimeline';
import { type SimOutputs } from '~/lib/prop-calculator/simulator';

import {
    TEST_ASSUMPTIONS,
    TEST_ASSUMPTIONS_TEXT,
} from '../../../lib/prop-calculator/fixtures/projectionAssumptions';
import { hasComputingIndicator } from '../computingIndicator';

const currentState = vi.hoisted(() => ({
    isPending: false,
    result: null as null | SimOutputs,
}));

const toolsWorkerBox = vi.hoisted(() => ({
    instances: [] as {
        runSpy: (request: unknown) => void;
        setState: (state: unknown) => void;
    }[],
}));

vi.mock('recharts', async (importOriginal) => {
    const actual = await importOriginal<typeof Recharts>();
    return {
        ...actual,
        ResponsiveContainer: ({ children }: { children: ReactElement }) =>
            cloneElement(children, { height: 200, width: 400 } as never),
    };
});

vi.mock('next/navigation', () => ({
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({ data: null, error: null, isPending: false }),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                bankroll: {
                    summary: { query: () => ({ data: undefined }) },
                },
                rulebook: {
                    get: { query: () => ({ data: undefined }) },
                },
            },
        },
    });
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading',
    () => ({
        ToolPageHeading: () => null,
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/InputsSummary',
    () => ({
        InputsSummary: () => null,
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({
        useBaseResult: () => ({
            error: null,
            isPending: currentState.isPending,
            result: currentState.result,
        }),
        useCalculatorInputs: () => ({ state: defaultCalculatorState() }),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker',
    async (importOriginal) => {
        const React = await import('react');
        const actual = await importOriginal<typeof UseToolsWorkerModule>();
        return {
            ToolsWorkerPhase: actual.ToolsWorkerPhase,
            useToolsWorker: () => {
                const [state, setState] = React.useState<unknown>({
                    phase: actual.ToolsWorkerPhase.Idle,
                });
                const indexReference = React.useRef<null | number>(null);
                if (indexReference.current === null) {
                    indexReference.current = toolsWorkerBox.instances.length;
                    toolsWorkerBox.instances.push({
                        runSpy: vi.fn(),
                        setState,
                    });
                }
                const instance =
                    toolsWorkerBox.instances[indexReference.current];
                return {
                    cancel: vi.fn(),
                    run: (request: unknown) => {
                        instance?.runSpy(request);
                    },
                    state,
                };
            },
        };
    },
);

const { BankrollView } =
    await import('~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/bankroll/BankrollView');
const { ToolsWorkerPhase: RealToolsWorkerPhase } =
    await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker');

function fakeSimOutputs(): SimOutputs {
    return {
        attemptPassProbability: 0.6,
        attemptPaysProbability: 0.3,
        costPerAttempt: 165,
        estimates: {
            attemptPassProbability: { standardError: 0.01 },
            attemptPaysProbability: { standardError: 0.01 },
            expectedMonthlyNet: { standardError: 20 },
            expectedNetPerAttempt: { standardError: 5 },
        },
        expectedNetPerAttempt: 45,
        netValues: [900, -165, -165, -165, 1400, -165, -165, -165],
    } as unknown as SimOutputs;
}

function monthEndRows() {
    return [
        {
            cashP10: 4100,
            cashP50: 5300,
            cashP90: 6100,
            day: 21,
            month: 1,
            payoutsP50: 910,
            spendP50: 495,
        },
        {
            cashP10: 3900,
            cashP50: 6200,
            cashP90: 7700,
            day: 42,
            month: 2,
            payoutsP50: 1440,
            spendP50: 330,
        },
        {
            cashP10: 4000,
            cashP50: 7000,
            cashP90: 9000,
            day: 63,
            month: 3,
            payoutsP50: 1275,
            spendP50: 165,
        },
    ];
}

function requireInput(element: Element | null): HTMLInputElement {
    if (element === null) throw new Error('expected the input to exist');
    return element as HTMLInputElement;
}

function runWorker(index: number): void {
    act(() => {
        toolsWorkerBox.instances[index]?.setState({
            phase: RealToolsWorkerPhase.Running,
        });
    });
}

function setInputValue(input: HTMLInputElement, value: string): void {
    Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value',
    )?.set?.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
}

function succeedProjection(): void {
    act(() => {
        toolsWorkerBox.instances[1]?.setState({
            phase: RealToolsWorkerPhase.Succeeded,
            result: {
                kind: ToolsResponseKind.Projection,
                monthEnds: monthEndRows(),
                result: timelineResult(),
                runId: 1,
            },
        });
    });
}

function succeedTwoStrategies(): void {
    const [first, second] = [timelineResult(6000), timelineResult(9000)];
    act(() => {
        toolsWorkerBox.instances[2]?.setState({
            phase: RealToolsWorkerPhase.Succeeded,
            result: {
                kind: ToolsResponseKind.TwoStrategies,
                results: [first, second],
                runId: 1,
            },
        });
    });
}

function timelineResult(finalCashP50 = 7000) {
    return {
        assumptions: TEST_ASSUMPTIONS,
        buyingPolicy: {
            accountLimit: 3,
            isDefaultLimit: true,
            liveTransferHazard: null,
            purchase: {
                budget: 650,
                kind: PurchaseOutlookKind.AtRisk,
                needed: 680,
                windowDays: 7,
            },
            waitingLimit: { kind: WaitingLimitKind.Idle, sessions: 5 },
        },
        cardsBoughtP50: 2,
        cashP10: [5000, 4000],
        cashP50: [5000, finalCashP50],
        cashP90: [5000, 9000],
        cumulativeSpendP10: [0, 495],
        cumulativeSpendP50: [0, 495],
        cumulativeSpendP90: [0, 495],
        days: [0, 180],
        measuredCycleDays: 42,
        pathRuin: 0.05,
        payoutP10: [0, 0],
        payoutP50: [0, 0],
        payoutP90: [0, 0],
        pFinalNetNegative: 0.1,
        withdrawnP10: [0, 0],
        withdrawnP50: [0, 0],
        withdrawnP90: [0, 0],
    };
}

describe('BankrollView (PT-62a): no video figure renders unless the user typed the inputs', () => {
    let root: Root;
    let container: HTMLElement;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        toolsWorkerBox.instances = [];
        currentState.isPending = false;
        currentState.result = fakeSimOutputs();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    it('renders none of the video figures (150000, 214375, 3.5) by default', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        expect(container.textContent).not.toContain('150,000');
        expect(container.textContent).not.toContain('150000');
        expect(container.textContent).not.toContain('214,375');
        expect(container.textContent).not.toContain('214375');
        expect(container.textContent).not.toContain('3.5x');
    });

    it('shows no attempts-affordable, batch or projection figures before the user enters a budget or a starting bankroll', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        expect(container.textContent).toContain(
            'Enter a starting bankroll and a period.',
        );
        const budgetInput = container.querySelector('#bankroll-budget');
        expect(budgetInput).not.toBeNull();
        expect((budgetInput as HTMLInputElement).value).toBe('');
        const startInput = container.querySelector('#bankroll-start');
        expect((startInput as HTMLInputElement).value).toBe('');
    });

    it('shows the plan-level attempt cost and P(attempt pays) even with no budget typed (not a video figure)', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        expect(container.textContent).toContain('Attempt cost');
        expect(container.textContent).toContain(
            'Chance that an attempt pays out',
        );
    });

    it('requests a Batch price once a budget is typed, and shows the worker result once it succeeds', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        const budgetInput = requireInput(
            container.querySelector('#bankroll-budget'),
        );
        act(() => {
            setInputValue(budgetInput, '5000');
        });

        const setupInstance = toolsWorkerBox.instances[0];
        expect(setupInstance).toBeDefined();
        const runSpy = vi.fn();
        if (setupInstance) setupInstance.runSpy = runSpy;

        act(() => {
            setInputValue(budgetInput, '5000');
        });

        act(() => {
            setInputValue(budgetInput, '4000');
        });
        expect(runSpy).toHaveBeenCalled();
        const [request] = runSpy.mock.calls.at(-1) as [
            { kind: ToolsRequestKind; runId: number },
        ];
        expect(request.kind).toBe(ToolsRequestKind.DistributionBatch);

        act(() => {
            setupInstance?.setState({
                phase: RealToolsWorkerPhase.Succeeded,
                result: {
                    kind: ToolsResponseKind.Batch,
                    result: {
                        crossCheckLossProbability: 0.22,
                        fundedValueToAttemptCostRatio: 1.7,
                        lossProbability: 0.18,
                        lossProbabilityReason: null,
                        lossProbabilityStandardError: 0.02,
                        meanNet: 320,
                    },
                    runId: request.runId,
                },
            });
        });

        expect(container.textContent).toContain('18%');
    });

    function enterProjectionInputs(): void {
        act(() => {
            setInputValue(
                requireInput(container.querySelector('#bankroll-start')),
                '5000',
            );
        });
        act(() => {
            setInputValue(
                requireInput(container.querySelector('#bankroll-horizon')),
                '180',
            );
        });
        act(() => {
            setInputValue(
                requireInput(container.querySelector('#bankroll-reinvest')),
                '1',
            );
        });
    }

    function enterTwoStrategiesInputs(): void {
        for (const [id, value] of [
            ['#bankroll-two-strategies-start', '5000'],
            ['#bankroll-two-strategies-horizon', '60'],
            ['#bankroll-two-strategies-risk-b', '500'],
        ] as const) {
            act(() => {
                setInputValue(requireInput(container.querySelector(id)), value);
            });
        }
    }

    function enterCycles(): void {
        for (const [id, value] of [
            ['#bankroll-two-strategies-cycle-multiple-a', '5'],
            ['#bankroll-two-strategies-cycle-days-a', '60'],
            ['#bankroll-two-strategies-cycle-multiple-b', '3'],
            ['#bankroll-two-strategies-cycle-days-b', '30'],
        ] as const) {
            act(() => {
                setInputValue(requireInput(container.querySelector(id)), value);
            });
        }
    }

    it('shows no closed-form figure without bands, even with a cycle entered (PT-82 step 5)', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        enterProjectionInputs();
        act(() => {
            setInputValue(
                requireInput(
                    container.querySelector('#bankroll-cycle-multiple'),
                ),
                '3',
            );
        });
        act(() => {
            setInputValue(
                requireInput(container.querySelector('#bankroll-cycle-days')),
                '30',
            );
        });

        expect(container.textContent).not.toContain(
            'Example with your own growth, not a forecast (',
        );
        expect(container.textContent).not.toContain('3,645,000');
    });

    it('shows no closed-form figure beside bands until a cycle is entered, not one built from the reinvest fraction (PT-82 step 5)', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        enterProjectionInputs();
        succeedProjection();

        expect(container.textContent).toContain('1.4×');
        expect(container.textContent).toContain(
            '$650 a month is less than the $680 for an eval and its activation within 7 days, so you can lose an eval that you passed.',
        );
        expect(container.textContent).toContain(TEST_ASSUMPTIONS_TEXT);
        expect(container.textContent).not.toContain(
            'Example with your own growth, not a forecast (',
        );
        expect(container.textContent).not.toContain(
            '× 2 every 21 trading days',
        );
    });

    it('says in place of the figures that the budget buys nothing', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        enterProjectionInputs();
        const result = {
            ...timelineResult(),
            buyingPolicy: {
                ...timelineResult().buyingPolicy,
                purchase: {
                    available: 100,
                    cost: PurchaseCostKind.Evaluation,
                    kind: PurchaseOutlookKind.Nothing,
                    limit: PurchaseLimitKind.MonthlyBudget,
                    needed: 209,
                },
            },
        };
        act(() => {
            toolsWorkerBox.instances[1]?.setState({
                phase: RealToolsWorkerPhase.Succeeded,
                result: {
                    kind: ToolsResponseKind.Projection,
                    monthEnds: monthEndRows(),
                    result,
                    runId: 1,
                },
            });
        });

        expect(container.textContent).toContain(
            'Nothing is bought: $100 a month is less than the eval of $209.',
        );
        expect(container.textContent).not.toContain('Path ruin');
        expect(container.textContent).not.toContain('1.40x');
        expect(container.textContent).not.toContain(
            'Bankroll at the end of each month',
        );
    });

    it('shows the closed-form figure of the entered cycle beside bands, with the multiple and days it assumed (PT-82 step 5)', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        enterProjectionInputs();
        act(() => {
            setInputValue(
                requireInput(
                    container.querySelector('#bankroll-cycle-multiple'),
                ),
                '3',
            );
        });
        act(() => {
            setInputValue(
                requireInput(container.querySelector('#bankroll-cycle-days')),
                '30',
            );
        });
        succeedProjection();

        expect(container.textContent).toContain(
            'Example with your own growth, not a forecast (',
        );
        expect(container.textContent).toContain('× 3 every 30 trading days');
        expect(container.textContent).toContain('$3,645,000');
        expect(container.textContent).not.toContain(
            '× 2 every 21 trading days',
        );
    });

    it('draws the month-end bands and a table with a row per month in place of one final-day figure (PT-82 step 1)', async () => {
        act(() => {
            root.render(<BankrollView />);
        });
        enterProjectionInputs();
        expect(
            container.querySelectorAll(
                ':scope table[aria-label="Bankroll per month"] tbody [data-slot="skeleton"]',
            ).length,
        ).toBeGreaterThan(0);
        await act(async () => {
            succeedProjection();
            await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/MonthEndChart');
        });

        const table = container.querySelector(
            'table[aria-label="Bankroll per month"]',
        );
        expect(table).not.toBeNull();
        const rows = [...(table?.querySelectorAll(':scope tbody tr') ?? [])];
        expect(rows).toHaveLength(3);
        expect(container.textContent).not.toContain(
            'Do not set a budget on these figures',
        );
        expect(container.textContent).toContain(
            'You hold at most 3 at once, the most this plan allows, and buy a new one when you can also pay for its activation.',
        );
        expect(rows[0]?.textContent).toContain('1 (day 21)');
        expect(rows[0]?.textContent).toContain('$4,100');
        expect(rows[0]?.textContent).toContain('$5,300');
        expect(rows[0]?.textContent).toContain('$6,100');
        expect(rows[0]?.textContent).toContain('$910');
        expect(rows[0]?.textContent).toContain('$495');
        expect(rows[2]?.textContent).toContain('3 (day 63)');
        expect(rows[2]?.textContent).toContain('$1,275');
        expect(rows[2]?.textContent).toContain('$165');
        expect(
            container.querySelector(
                '.app-prop-calculator__bankroll-month-end-chart',
            ),
        ).not.toBeNull();
        expect(container.querySelectorAll('.recharts-area')).toHaveLength(1);
        expect(container.textContent).not.toContain(
            'Bankroll at the end (bad, middle, good case)',
        );
    });

    it('hides the previous projection once a required input is cleared', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        enterProjectionInputs();
        succeedProjection();
        expect(
            container.querySelector('table[aria-label="Bankroll per month"]'),
        ).not.toBeNull();

        act(() => {
            setInputValue(
                requireInput(container.querySelector('#bankroll-start')),
                '',
            );
        });

        expect(
            container.querySelector('table[aria-label="Bankroll per month"]'),
        ).toBeNull();
        expect(container.textContent).not.toContain('$910');
    });

    it('sends the entered round budget in the projection request (PT-82 step 3)', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        enterProjectionInputs();
        const instance = toolsWorkerBox.instances[1];
        const runSpy = vi.fn();
        if (instance) instance.runSpy = runSpy;
        act(() => {
            setInputValue(
                requireInput(container.querySelector('#bankroll-round-budget')),
                '1000',
            );
        });

        const [request] = runSpy.mock.calls.at(-1) as [
            {
                bankroll: { roundBudget: null | number };
                kind: ToolsRequestKind;
            },
        ];
        expect(request.kind).toBe(ToolsRequestKind.Projection);
        expect(request.bankroll.roundBudget).toBe(1000);
    });

    it('prices the Setup batch from the shared calculator distribution that sets the affordable attempts', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        const setupInstance = toolsWorkerBox.instances[0];
        const runSpy = vi.fn();
        if (setupInstance) setupInstance.runSpy = runSpy;
        act(() => {
            setInputValue(
                requireInput(container.querySelector('#bankroll-budget')),
                '5000',
            );
        });
        const shared = fakeSimOutputs();
        const [request] = runSpy.mock.calls.at(-1) as [
            {
                attempts: number;
                costPerAttempt: number;
                netValues: readonly number[];
            },
        ];
        expect(request.attempts).toBe(Math.floor(5000 / shared.costPerAttempt));
        expect(request.costPerAttempt).toBe(shared.costPerAttempt);
        expect(request.netValues).toEqual(shared.netValues);
    });

    it('shows the worker failure reason on the Setup card instead of a bare n/a when the Batch request fails', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        const budgetInput = requireInput(
            container.querySelector('#bankroll-budget'),
        );
        act(() => {
            setInputValue(budgetInput, '5000');
        });

        const setupInstance = toolsWorkerBox.instances[0];
        expect(setupInstance).toBeDefined();

        act(() => {
            setupInstance?.setState({
                phase: RealToolsWorkerPhase.Failed,
                reason: 'toolsWorker: no plan for the requested firm and serial',
            });
        });

        expect(container.textContent).toContain(
            'toolsWorker: no plan for the requested firm and serial',
        );
        expect(container.querySelector('[role="alert"]')?.textContent).toBe(
            'toolsWorker: no plan for the requested firm and serial',
        );
    });

    it('shows the worker failure reason on the Projection card instead of the generic empty-input copy once inputs are filled', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        const startInput = requireInput(
            container.querySelector('#bankroll-start'),
        );
        const horizonInput = requireInput(
            container.querySelector('#bankroll-horizon'),
        );
        act(() => {
            setInputValue(startInput, '5000');
        });
        act(() => {
            setInputValue(horizonInput, '180');
        });

        const projectionInstance = toolsWorkerBox.instances[1];
        expect(projectionInstance).toBeDefined();

        act(() => {
            projectionInstance?.setState({
                phase: RealToolsWorkerPhase.Failed,
                reason: 'toolsWorker: no plan for the requested firm and serial',
            });
        });

        expect(container.textContent).toContain(
            'toolsWorker: no plan for the requested firm and serial',
        );
        expect(container.textContent).not.toContain(
            'Enter a starting bankroll and a period.',
        );
        expect(container.querySelector('[role="alert"]')?.textContent).toBe(
            'toolsWorker: no plan for the requested firm and serial',
        );
    });

    it('shows the Projection card computing indicator and skeletons, not asking for inputs, while its filled-in request runs', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        const startInput = requireInput(
            container.querySelector('#bankroll-start'),
        );
        const horizonInput = requireInput(
            container.querySelector('#bankroll-horizon'),
        );
        act(() => {
            setInputValue(startInput, '5000');
        });
        act(() => {
            setInputValue(horizonInput, '180');
        });

        const projectionInstance = toolsWorkerBox.instances[1];
        expect(projectionInstance).toBeDefined();
        act(() => {
            projectionInstance?.setState({
                phase: RealToolsWorkerPhase.Running,
            });
        });

        const projection = container.querySelector(
            'section[aria-labelledby="bankroll-projection-heading"]',
        );
        expect(hasComputingIndicator(projection)).toBe(true);
        expect(projection?.textContent).not.toContain('Simulating');
        expect(
            projection?.querySelector(
                ':scope [aria-busy="true"] [data-slot="skeleton"]',
            ),
        ).not.toBeNull();
        expect(projection?.textContent).not.toContain(
            'Enter a starting bankroll and a period.',
        );
    });

    it('clears the Setup card failure banner once the budget is cleared, since no request is current (PT-62a LOW)', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        const budgetInput = requireInput(
            container.querySelector('#bankroll-budget'),
        );
        act(() => {
            setInputValue(budgetInput, '5000');
        });

        const setupInstance = toolsWorkerBox.instances[0];
        expect(setupInstance).toBeDefined();

        act(() => {
            setupInstance?.setState({
                phase: RealToolsWorkerPhase.Failed,
                reason: 'toolsWorker: no plan for the requested firm and serial',
            });
        });
        expect(container.textContent).toContain(
            'toolsWorker: no plan for the requested firm and serial',
        );

        act(() => {
            setInputValue(budgetInput, '');
        });

        expect(container.textContent).not.toContain(
            'toolsWorker: no plan for the requested firm and serial',
        );
    });

    it('does not request a Batch price while the base simulation has not caught up to the latest inputs (isPending)', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        const budgetInput = requireInput(
            container.querySelector('#bankroll-budget'),
        );
        act(() => {
            setInputValue(budgetInput, '5000');
        });

        const setupInstance = toolsWorkerBox.instances[0];
        expect(setupInstance).toBeDefined();

        currentState.isPending = true;
        const runSpy = vi.fn();
        if (setupInstance) setupInstance.runSpy = runSpy;

        act(() => {
            setInputValue(budgetInput, '6000');
        });

        expect(runSpy).not.toHaveBeenCalled();
    });

    it('keeps the raw characters typed into a Projection number field even while they parse to nothing', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        const horizonInput = requireInput(
            container.querySelector('#bankroll-horizon'),
        );
        act(() => {
            setInputValue(horizonInput, '-1');
        });
        expect(horizonInput.value).toBe('-1');
    });

    it('does not double-fire the projection request when run() itself triggers a Running re-render', () => {
        act(() => {
            root.render(<BankrollView />);
        });
        act(() => {
            setInputValue(
                requireInput(container.querySelector('#bankroll-start')),
                '5000',
            );
        });

        const instance = toolsWorkerBox.instances[1];
        expect(instance).toBeDefined();
        let calls = 0;
        const runSpy = vi.fn(() => {
            calls += 1;
            if (calls === 1) {
                instance?.setState({ phase: RealToolsWorkerPhase.Running });
            }
        });
        if (instance) instance.runSpy = runSpy;

        act(() => {
            setInputValue(
                requireInput(container.querySelector('#bankroll-horizon')),
                '180',
            );
        });

        expect(runSpy).toHaveBeenCalledTimes(1);
    });

    describe('TwoStrategiesCard (PT-62b)', () => {
        it('requests a TwoStrategies price once both strategies and a start/horizon are typed, labels the alternate risk as a what-if, and renders both bands', () => {
            act(() => {
                root.render(<BankrollView />);
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector(
                            '#bankroll-two-strategies-start',
                        ),
                    ),
                    '5000',
                );
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector(
                            '#bankroll-two-strategies-horizon',
                        ),
                    ),
                    '180',
                );
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector(
                            '#bankroll-two-strategies-reinvest',
                        ),
                    ),
                    '1',
                );
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector(
                            '#bankroll-two-strategies-risk-b',
                        ),
                    ),
                    '500',
                );
            });

            expect(container.textContent).toContain(
                'Not according to your rules',
            );

            const instance = toolsWorkerBox.instances[2];
            expect(instance).toBeDefined();
            const runSpy = vi.fn();
            if (instance) instance.runSpy = runSpy;
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector(
                            '#bankroll-two-strategies-risk-b',
                        ),
                    ),
                    '600',
                );
            });
            expect(runSpy).toHaveBeenCalled();
            const [request] = runSpy.mock.calls.at(-1) as [
                { kind: ToolsRequestKind; runId: number },
            ];
            expect(request.kind).toBe(ToolsRequestKind.TwoStrategies);

            act(() => {
                instance?.setState({
                    phase: RealToolsWorkerPhase.Succeeded,
                    result: {
                        kind: ToolsResponseKind.TwoStrategies,
                        results: [
                            {
                                assumptions: TEST_ASSUMPTIONS,
                                buyingPolicy: {
                                    accountLimit: 3,
                                    isDefaultLimit: true,
                                    liveTransferHazard: null,
                                    purchase: {
                                        kind: PurchaseOutlookKind.Covered,
                                    },
                                    waitingLimit: {
                                        kind: WaitingLimitKind.Idle,
                                        sessions: 5,
                                    },
                                },
                                cardsBoughtP50: 2,
                                cashP10: [5000, 4000],
                                cashP50: [5000, 6000],
                                cashP90: [5000, 8000],
                                cumulativeSpendP10: [0, 500],
                                cumulativeSpendP50: [0, 500],
                                cumulativeSpendP90: [0, 500],
                                days: [0, 180],
                                measuredCycleDays: 42,
                                pathRuin: 0.05,
                                payoutP10: [0, 0],
                                payoutP50: [0, 0],
                                payoutP90: [0, 0],
                                pFinalNetNegative: 0.1,
                                withdrawnP10: [0, 0],
                                withdrawnP50: [0, 0],
                                withdrawnP90: [0, 0],
                            },
                            {
                                assumptions: TEST_ASSUMPTIONS,
                                buyingPolicy: {
                                    accountLimit: 3,
                                    isDefaultLimit: true,
                                    liveTransferHazard: null,
                                    purchase: {
                                        kind: PurchaseOutlookKind.Covered,
                                    },
                                    waitingLimit: {
                                        kind: WaitingLimitKind.Idle,
                                        sessions: 5,
                                    },
                                },
                                cardsBoughtP50: 3,
                                cashP10: [5000, 4500],
                                cashP50: [5000, 9000],
                                cashP90: [5000, 12_000],
                                cumulativeSpendP10: [0, 800],
                                cumulativeSpendP50: [0, 800],
                                cumulativeSpendP90: [0, 800],
                                days: [0, 180],
                                measuredCycleDays: 30,
                                pathRuin: 0.12,
                                payoutP10: [0, 0],
                                payoutP50: [0, 0],
                                payoutP90: [0, 0],
                                pFinalNetNegative: 0.2,
                                withdrawnP10: [0, 0],
                                withdrawnP50: [0, 0],
                                withdrawnP90: [0, 0],
                            },
                        ],
                        runId: request.runId,
                    },
                });
            });
            expect(container.textContent).toContain(
                'You hold at most 3 at once, the most this plan allows, and buy a new one when you can also pay for its activation.',
            );
            expect(
                container.textContent.split(TEST_ASSUMPTIONS_TEXT),
            ).toHaveLength(3);

            expect(container.textContent).toContain('1.2×');
            expect(container.textContent).toContain('1.8×');
            expect(container.textContent).not.toContain(
                'Example with your own growth, not a forecast (',
            );
        });

        it('prints one 5x cycle of 60 days against chained 3x cycles of 30 days as 25,000 against 45,000, labelled with the cycles it assumed (PT-82 step 4)', () => {
            act(() => {
                root.render(<BankrollView />);
            });
            enterTwoStrategiesInputs();
            enterCycles();
            succeedTwoStrategies();

            const list = container.querySelector(
                'ul[aria-label="Example with your own growth"]',
            );
            expect(list).not.toBeNull();
            const items = [...(list?.querySelectorAll('li') ?? [])].map(
                (item) => item.textContent,
            );
            expect(items).toEqual([
                'Example with your own growth, strategy A (× 5 every 60 trading days): $25,000',
                'Example with your own growth, strategy B (× 3 every 30 trading days): $45,000',
            ]);
        });

        it('hides the closed-form figures without bands or while either cycle is incomplete (PT-82 step 5)', () => {
            act(() => {
                root.render(<BankrollView />);
            });
            enterTwoStrategiesInputs();
            enterCycles();
            expect(container.textContent).not.toContain('$25,000');

            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector(
                            '#bankroll-two-strategies-cycle-days-b',
                        ),
                    ),
                    '',
                );
            });
            succeedTwoStrategies();
            expect(
                container.querySelector(
                    'ul[aria-label="Example with your own growth"]',
                ),
            ).toBeNull();
        });

        it('sends the entered capacity, monthly budget, payout lag and round budget with the two-strategies request instead of null, null, 0 and null (PT-82 step 4)', () => {
            act(() => {
                root.render(<BankrollView />);
            });
            enterTwoStrategiesInputs();
            const instance = toolsWorkerBox.instances[2];
            const runSpy = vi.fn();
            if (instance) instance.runSpy = runSpy;
            for (const [id, value] of [
                ['#bankroll-capacity', '3'],
                ['#bankroll-monthly-budget', '1500'],
                ['#bankroll-payout-lag', '7'],
                ['#bankroll-round-budget', '900'],
            ] as const) {
                act(() => {
                    setInputValue(
                        requireInput(container.querySelector(id)),
                        value,
                    );
                });
            }

            const [request] = runSpy.mock.calls.at(-1) as [
                {
                    bankroll: {
                        maxConcurrentAccounts: null | number;
                        monthlyBudget: null | number;
                        payoutLagDays: number;
                        roundBudget: null | number;
                    };
                    kind: ToolsRequestKind;
                },
            ];
            expect(request.kind).toBe(ToolsRequestKind.TwoStrategies);
            expect(request.bankroll.maxConcurrentAccounts).toBe(3);
            expect(request.bankroll.monthlyBudget).toBe(1500);
            expect(request.bankroll.payoutLagDays).toBe(7);
            expect(request.bankroll.roundBudget).toBe(900);
        });

        it('does not double-fire the worker request when run() itself triggers a Running re-render (PT-62b CRITICAL runId-in-key fix)', () => {
            act(() => {
                root.render(<BankrollView />);
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector(
                            '#bankroll-two-strategies-start',
                        ),
                    ),
                    '5000',
                );
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector(
                            '#bankroll-two-strategies-horizon',
                        ),
                    ),
                    '180',
                );
            });

            const instance = toolsWorkerBox.instances[2];
            expect(instance).toBeDefined();
            let calls = 0;
            const runSpy = vi.fn(() => {
                calls += 1;
                if (calls === 1) {
                    instance?.setState({ phase: RealToolsWorkerPhase.Running });
                }
            });
            if (instance) instance.runSpy = runSpy;

            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector(
                            '#bankroll-two-strategies-risk-b',
                        ),
                    ),
                    '500',
                );
            });

            expect(runSpy).toHaveBeenCalledTimes(1);
        });

        it('wires the Strategy B conflict disclosure to the risk-b field via aria-describedby (PT-62b review MEDIUM fix)', () => {
            act(() => {
                root.render(<BankrollView />);
            });
            const riskBInput = requireInput(
                container.querySelector('#bankroll-two-strategies-risk-b'),
            );
            expect(riskBInput.getAttribute('aria-describedby')).toBeNull();

            act(() => {
                setInputValue(riskBInput, '500');
            });

            const message = container.querySelector(
                '#bankroll-two-strategies-risk-b-conflict',
            );
            expect(message).not.toBeNull();
            expect(riskBInput.getAttribute('aria-describedby')).toBe(
                'bankroll-two-strategies-risk-b-conflict',
            );
        });
    });

    describe('BatchCard (PT-62b)', () => {
        it('requests a Batch price for a user-typed attempt count and shows the EV, funded-value ratio and the binomial cross-check', () => {
            act(() => {
                root.render(<BankrollView />);
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-batch-attempts'),
                    ),
                    '40',
                );
            });

            const instance = toolsWorkerBox.instances[3];
            expect(instance).toBeDefined();
            const runSpy = vi.fn();
            if (instance) instance.runSpy = runSpy;
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-batch-attempts'),
                    ),
                    '41',
                );
            });
            expect(runSpy).toHaveBeenCalled();
            const [request] = runSpy.mock.calls.at(-1) as [
                { attempts: number; kind: ToolsRequestKind; runId: number },
            ];
            expect(request.kind).toBe(ToolsRequestKind.Batch);
            expect(request.attempts).toBe(41);

            act(() => {
                instance?.setState({
                    phase: RealToolsWorkerPhase.Succeeded,
                    result: {
                        kind: ToolsResponseKind.Batch,
                        result: {
                            crossCheckLossProbability: 0.22,
                            fundedValueToAttemptCostRatio: 1.7,
                            lossProbability: 0.18,
                            lossProbabilityReason: null,
                            lossProbabilityStandardError: 0.02,
                            meanNet: 320,
                        },
                        runId: request.runId,
                    },
                });
            });

            expect(container.textContent).toContain('18%');
            expect(container.textContent).toContain('22%');
            expect(container.textContent).toContain('1.70');
        });

        it('does not double-fire the worker request when run() itself triggers a Running re-render (PT-62b CRITICAL runId-in-key fix)', () => {
            act(() => {
                root.render(<BankrollView />);
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-batch-attempts'),
                    ),
                    '40',
                );
            });

            const instance = toolsWorkerBox.instances[3];
            expect(instance).toBeDefined();
            let calls = 0;
            const runSpy = vi.fn(() => {
                calls += 1;
                if (calls === 1) {
                    instance?.setState({ phase: RealToolsWorkerPhase.Running });
                }
            });
            if (instance) instance.runSpy = runSpy;

            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-batch-attempts'),
                    ),
                    '41',
                );
            });

            expect(runSpy).toHaveBeenCalledTimes(1);
        });
    });

    describe('SameEvCard (PT-62b)', () => {
        it('requests a SameEv price for two risk levels and shows EV, P(no payout) and loss risk side by side', () => {
            act(() => {
                root.render(<BankrollView />);
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-same-ev-bankroll'),
                    ),
                    '5000',
                );
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-same-ev-risk-b'),
                    ),
                    '500',
                );
            });

            const instance = toolsWorkerBox.instances[4];
            expect(instance).toBeDefined();
            const runSpy = vi.fn();
            if (instance) instance.runSpy = runSpy;
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-same-ev-risk-b'),
                    ),
                    '600',
                );
            });
            expect(runSpy).toHaveBeenCalled();
            const [request] = runSpy.mock.calls.at(-1) as [
                { kind: ToolsRequestKind; runId: number },
            ];
            expect(request.kind).toBe(ToolsRequestKind.SameEv);

            act(() => {
                instance?.setState({
                    phase: RealToolsWorkerPhase.Succeeded,
                    result: {
                        kind: ToolsResponseKind.SameEv,
                        results: [
                            {
                                evPerAttempt: 45,
                                evPerAttemptStandardError: 5,
                                lossRisk: 0.12,
                                noPayoutProbability: 0.08,
                            },
                            {
                                evPerAttempt: 44,
                                evPerAttemptStandardError: 6,
                                lossRisk: 0.15,
                                noPayoutProbability: 0.09,
                            },
                        ],
                        runId: request.runId,
                    },
                });
            });

            expect(container.textContent).toContain('$45');
            expect(container.textContent).toContain('$44');
            expect(container.textContent).toContain('12%');
            expect(container.textContent).toContain('15%');
        });

        it('does not double-fire the worker request when run() itself triggers a Running re-render (PT-62b CRITICAL runId-in-key fix)', () => {
            act(() => {
                root.render(<BankrollView />);
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-same-ev-bankroll'),
                    ),
                    '5000',
                );
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-same-ev-risk-b'),
                    ),
                    '500',
                );
            });

            const instance = toolsWorkerBox.instances[4];
            expect(instance).toBeDefined();
            let calls = 0;
            const runSpy = vi.fn(() => {
                calls += 1;
                if (calls === 1) {
                    instance?.setState({ phase: RealToolsWorkerPhase.Running });
                }
            });
            if (instance) instance.runSpy = runSpy;

            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-same-ev-risk-b'),
                    ),
                    '600',
                );
            });

            expect(runSpy).toHaveBeenCalledTimes(1);
        });

        it('wires the Strategy B conflict disclosure to the risk-b field via aria-describedby (PT-62b review MEDIUM fix)', () => {
            act(() => {
                root.render(<BankrollView />);
            });
            const riskBInput = requireInput(
                container.querySelector('#bankroll-same-ev-risk-b'),
            );
            expect(riskBInput.getAttribute('aria-describedby')).toBeNull();

            act(() => {
                setInputValue(riskBInput, '500');
            });

            const message = container.querySelector(
                '#bankroll-same-ev-risk-b-conflict',
            );
            expect(message).not.toBeNull();
            expect(riskBInput.getAttribute('aria-describedby')).toBe(
                'bankroll-same-ev-risk-b-conflict',
            );
        });
    });

    describe('LeversCard (PT-62b)', () => {
        it('requests Levers for the typed candidate lists and labels risk and trades-per-day rows as conflicting with Hard Rule 3', () => {
            act(() => {
                root.render(<BankrollView />);
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-levers-bankroll'),
                    ),
                    '5000',
                );
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-levers-risks'),
                    ),
                    '200,300',
                );
            });

            const instance = toolsWorkerBox.instances[5];
            expect(instance).toBeDefined();
            const runSpy = vi.fn();
            if (instance) instance.runSpy = runSpy;
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-levers-risks'),
                    ),
                    '200,300,400',
                );
            });
            expect(runSpy).toHaveBeenCalled();
            const [request] = runSpy.mock.calls.at(-1) as [
                {
                    kind: ToolsRequestKind;
                    risks: null | readonly number[];
                    runId: number;
                },
            ];
            expect(request.kind).toBe(ToolsRequestKind.Levers);
            expect(request.risks).toEqual([200, 300, 400]);

            act(() => {
                instance?.setState({
                    phase: RealToolsWorkerPhase.Succeeded,
                    result: {
                        kind: ToolsResponseKind.Levers,
                        rows: [
                            {
                                deltaEvPerAttempt: 0,
                                deltaMonthlyNet: 0,
                                deltaPassProbability: 0,
                                evPerAttempt: 45,
                                kind: BankrollLeverKind.Base,
                                label: null,
                                lossRisk: 0.18,
                                monthlyNet: 500,
                                passProbability: 0.6,
                                value: null,
                            },
                            {
                                deltaEvPerAttempt: 5,
                                deltaMonthlyNet: 40,
                                deltaPassProbability: 0.02,
                                evPerAttempt: 50,
                                kind: BankrollLeverKind.Risk,
                                label: BankrollLeverLabel.ConflictsWithHardRule3,
                                lossRisk: 0.2,
                                monthlyNet: 540,
                                passProbability: 0.62,
                                value: 300,
                            },
                        ],
                        runId: request.runId,
                    },
                });
            });

            expect(container.textContent).toContain(
                'Not according to your rules',
            );
            expect(container.textContent).toContain('$40');
            expect(container.textContent).toContain('20%');
        });

        it('formats a Risk row value as currency and a TradesPerDay row value as a plain count (PT-62b review MEDIUM fix)', () => {
            act(() => {
                root.render(<BankrollView />);
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-levers-bankroll'),
                    ),
                    '5000',
                );
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-levers-risks'),
                    ),
                    '200,300',
                );
            });

            const instance = toolsWorkerBox.instances[5];
            expect(instance).toBeDefined();

            act(() => {
                instance?.setState({
                    phase: RealToolsWorkerPhase.Succeeded,
                    result: {
                        kind: ToolsResponseKind.Levers,
                        rows: [
                            {
                                deltaEvPerAttempt: 5,
                                deltaMonthlyNet: 40,
                                deltaPassProbability: 0.02,
                                evPerAttempt: 50,
                                kind: BankrollLeverKind.Risk,
                                label: null,
                                lossRisk: 0.2,
                                monthlyNet: 540,
                                passProbability: 0.62,
                                value: 300,
                            },
                            {
                                deltaEvPerAttempt: 3,
                                deltaMonthlyNet: 20,
                                deltaPassProbability: 0.01,
                                evPerAttempt: 48,
                                kind: BankrollLeverKind.TradesPerDay,
                                label: null,
                                lossRisk: 0.19,
                                monthlyNet: 520,
                                passProbability: 0.61,
                                value: 2,
                            },
                        ],
                        runId: 1,
                    },
                });
            });

            const rows = [
                ...container.querySelectorAll<HTMLTableRowElement>(
                    ':scope tbody tr',
                ),
            ];
            const riskRow = rows.find((row) =>
                row.textContent.startsWith('Risk'),
            );
            const riskValueCell = riskRow?.cells[1];
            expect(riskValueCell?.textContent).toBe('$300');

            const tradesRow = rows.find((row) =>
                row.textContent.startsWith('Trades per day'),
            );
            const tradesValueCell = tradesRow?.cells[1];
            expect(tradesValueCell?.textContent).toBe('2');
        });

        it('does not double-fire the worker request when run() itself triggers a Running re-render (PT-62b CRITICAL runId-in-key fix)', () => {
            act(() => {
                root.render(<BankrollView />);
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-levers-bankroll'),
                    ),
                    '5000',
                );
            });
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-levers-risks'),
                    ),
                    '200,300',
                );
            });

            const instance = toolsWorkerBox.instances[5];
            expect(instance).toBeDefined();
            let calls = 0;
            const runSpy = vi.fn(() => {
                calls += 1;
                if (calls === 1) {
                    instance?.setState({ phase: RealToolsWorkerPhase.Running });
                }
            });
            if (instance) instance.runSpy = runSpy;

            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-levers-risks'),
                    ),
                    '200,300,400',
                );
            });

            expect(runSpy).toHaveBeenCalledTimes(1);
        });
    });
});

describe('BankrollView panels: inputs beside results, one field per row, skeletons while computing', () => {
    let root: Root;
    let container: HTMLElement;

    const SECTIONS = [
        'bankroll-setup-heading',
        'bankroll-projection-heading',
        'bankroll-two-strategies-heading',
        'bankroll-batch-heading',
        'bankroll-same-ev-heading',
        'bankroll-levers-heading',
        'bankroll-spend-payout-curve-heading',
    ] as const;

    const FIELD_LABEL_COUNT = 27;
    const MAX_LABEL_WORDS = 5;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        toolsWorkerBox.instances = [];
        currentState.isPending = false;
        currentState.result = fakeSimOutputs();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(<BankrollView />);
        });
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    function sectionOf(headingId: string): HTMLElement {
        const section = container.querySelector<HTMLElement>(
            `section[aria-labelledby="${CSS.escape(headingId)}"]`,
        );
        if (section === null) throw new Error(`no section ${headingId}`);
        return section;
    }

    function columnsOf(headingId: string): {
        inputs: Element;
        results: Element;
    } {
        const layout = sectionOf(headingId).querySelector(
            '.app-inputs-beside-results',
        );
        const [inputs, results] = [...(layout?.children ?? [])];
        if (inputs === undefined || results === undefined) {
            throw new Error(`no inputs beside results in ${headingId}`);
        }
        return { inputs, results };
    }

    function type(id: string, value: string): void {
        act(() => {
            setInputValue(requireInput(container.querySelector(id)), value);
        });
    }

    it.each(SECTIONS)(
        'puts every %s field in one column of one field group, before the results',
        (headingId) => {
            const { inputs, results } = columnsOf(headingId);
            const group = inputs.querySelector('[data-slot="field-group"]');
            expect(group).not.toBeNull();
            expect(inputs.querySelector('[class*="grid-cols"]')).toBeNull();
            const fields = [...sectionOf(headingId).querySelectorAll('input')];
            expect(fields.length).toBeGreaterThan(0);
            for (const field of fields) {
                expect(group?.contains(field)).toBe(true);
            }
            expect(results.querySelector('input')).toBeNull();
        },
    );

    it('keeps every field label short and moves its units, ranges and notes behind an info button', () => {
        const labels = [
            ...container.querySelectorAll('[data-slot="field-label"]'),
        ];
        expect(labels).toHaveLength(FIELD_LABEL_COUNT);
        for (const label of labels) {
            const text = label.textContent;
            expect(text.split(' ').length).toBeLessThanOrEqual(MAX_LABEL_WORDS);
            expect(text).not.toMatch(/[$(),]/);
            expect(text.toLowerCase()).not.toContain('optional');
            expect(label.nextElementSibling?.getAttribute('aria-label')).toBe(
                `About ${text}`,
            );
        }
    });

    it.each(SECTIONS.filter((id) => id !== 'bankroll-setup-heading'))(
        'shows an empty state instead of figures in %s before its inputs are entered',
        (headingId) => {
            const { results } = columnsOf(headingId);
            expect(results.querySelector('[data-slot="empty"]')).not.toBeNull();
            expect(results.textContent).toContain('No result yet');
            expect(results.querySelector('[data-slot="skeleton"]')).toBeNull();
            expect(results.textContent).not.toContain(NOT_APPLICABLE);
        },
    );

    it('asks for a budget on the Setup panel instead of showing n/a budget figures', () => {
        const { results } = columnsOf('bankroll-setup-heading');
        expect(results.textContent).toContain(
            'Enter a budget to see what you can do with it.',
        );
        expect(results.textContent).not.toContain('Attempts you can buy');
        expect(results.textContent).toContain('Attempt cost');
    });

    it.each([
        {
            enter: () => {
                type('#bankroll-budget', '5000');
            },
            headingId: 'bankroll-setup-heading',
            index: 0,
        },
        {
            enter: () => {
                type('#bankroll-start', '5000');
                type('#bankroll-horizon', '180');
            },
            headingId: 'bankroll-projection-heading',
            index: 1,
        },
        {
            enter: () => {
                type('#bankroll-two-strategies-start', '5000');
                type('#bankroll-two-strategies-horizon', '60');
                type('#bankroll-two-strategies-risk-b', '500');
            },
            headingId: 'bankroll-two-strategies-heading',
            index: 2,
        },
        {
            enter: () => {
                type('#bankroll-batch-attempts', '40');
            },
            headingId: 'bankroll-batch-heading',
            index: 3,
        },
        {
            enter: () => {
                type('#bankroll-same-ev-bankroll', '5000');
                type('#bankroll-same-ev-risk-b', '500');
            },
            headingId: 'bankroll-same-ev-heading',
            index: 4,
        },
        {
            enter: () => {
                type('#bankroll-levers-bankroll', '5000');
                type('#bankroll-levers-risks', '200, 300');
            },
            headingId: 'bankroll-levers-heading',
            index: 5,
        },
        {
            enter: () => {
                type('#bankroll-curve-budgets', '5000, 10000');
            },
            headingId: 'bankroll-spend-payout-curve-heading',
            index: 6,
        },
    ])(
        'shows skeletons shaped like the result in $headingId while it computes, never a zero dollar, zero percent or n/a placeholder',
        ({ enter, headingId, index }) => {
            enter();
            runWorker(index);
            const { results } = columnsOf(headingId);
            expect(
                results.querySelectorAll('[data-slot="skeleton"]').length,
            ).toBeGreaterThan(0);
            expect(results.querySelector('[data-slot="empty"]')).toBeNull();
            const text = results.textContent;
            expect(text).not.toMatch(/\$0(?![\d,.])/);
            expect(text).not.toMatch(/(?<![\d.])0\.0%/);
            expect(text).not.toContain(NOT_APPLICABLE);
        },
    );
});
