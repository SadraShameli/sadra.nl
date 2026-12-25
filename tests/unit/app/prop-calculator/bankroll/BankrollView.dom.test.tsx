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
    type DayPolicy,
    DayStopRuleKind,
    PolicySizing,
} from '~/lib/prop-calculator/core';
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
import { infoText } from '../infoPopover';
import { statStripValue } from '../statStripValue';

const currentState = vi.hoisted(() => ({
    evalDayPolicy: null as DayPolicy | null,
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
        useCalculatorInputs: () => ({
            state: {
                ...defaultCalculatorState(),
                evalDayPolicy: currentState.evalDayPolicy,
            },
        }),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollAttempts',
    () => ({
        useBankrollAttempts: () =>
            currentState.isPending
                ? { outcomes: null, state: { phase: 'running' } }
                : {
                      outcomes: currentState.result,
                      state: { phase: 'succeeded' },
                  },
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

const LADDER: DayPolicy = {
    ladder: [400, 200],
    maxLossesPerDay: null,
    sizing: PolicySizing.ContractCapped,
    stopRule: { kind: DayStopRuleKind.None },
};
const LADDER_NOTE =
    'Your eval ladder sets the risk in the eval, so another risk or number of trades only changes the funded phase.';
const EVAL_RULE_NOTE = 'the standard rules for evals.';
const PROJECTION_TITLE = 'Your bankroll month by month';
const OWN_GROWTH = 'With your own growth';
const TAB_COUNT = 4;

function openFolds(container: HTMLElement): void {
    for (const fold of container.querySelectorAll<HTMLButtonElement>(
        'button[aria-expanded="false"]:not([aria-haspopup])',
    )) {
        act(() => fold.click());
    }
}

function renderView(root: Root, container: HTMLElement): void {
    act(() => {
        root.render(<BankrollView />);
    });
    openFolds(container);
    for (let index = 0; index < TAB_COUNT; index++) {
        const tab = container.querySelectorAll('[role="tab"]')[index];
        act(() => {
            tab?.dispatchEvent(
                new MouseEvent('mousedown', { bubbles: true, button: 0 }),
            );
        });
        openFolds(container);
    }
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

function sectionTextOf(container: HTMLElement, headingId: string): string {
    return (
        container.querySelector(
            `section[aria-labelledby="${CSS.escape(headingId)}"]`,
        )?.textContent ?? ''
    );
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
        currentState.evalDayPolicy = null;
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
        renderView(root, container);
        expect(container.textContent).not.toContain('150,000');
        expect(container.textContent).not.toContain('150000');
        expect(container.textContent).not.toContain('214,375');
        expect(container.textContent).not.toContain('214375');
        expect(container.textContent).not.toContain('3.5x');
    });

    it('shows no attempts-affordable, batch or projection figures before the user enters a budget or a starting bankroll', () => {
        renderView(root, container);
        expect(container.textContent).toContain(
            'Enter your bankroll and how far to look ahead.',
        );
        const budgetInput = container.querySelector('#bankroll-bankroll');
        expect(budgetInput).not.toBeNull();
        expect((budgetInput as HTMLInputElement).value).toBe('');
        const startInput = container.querySelector('#bankroll-bankroll');
        expect((startInput as HTMLInputElement).value).toBe('');
    });

    it('shows the plan-level attempt cost and P(attempt pays) even with no budget typed (not a video figure)', () => {
        renderView(root, container);
        expect(container.textContent).toContain('Attempt cost');
        expect(container.textContent).toContain(
            'Chance that an attempt pays out',
        );
    });

    it('requests a Batch price once a budget is typed, and shows the worker result once it succeeds', () => {
        renderView(root, container);
        const budgetInput = requireInput(
            container.querySelector('#bankroll-bankroll'),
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
                requireInput(container.querySelector('#bankroll-bankroll')),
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
                '100',
            );
        });
    }

    function enterTwoStrategiesInputs(): void {
        for (const [id, value] of [
            ['#bankroll-bankroll', '5000'],
            ['#bankroll-horizon', '60'],
            ['#bankroll-risk-b', '500'],
        ] as const) {
            act(() => {
                setInputValue(requireInput(container.querySelector(id)), value);
            });
        }
    }

    function enterCycles(): void {
        for (const [id, value] of [
            ['#bankroll-compare-cycle-multiple-a', '5'],
            ['#bankroll-compare-cycle-days-a', '60'],
            ['#bankroll-compare-cycle-multiple-b', '3'],
            ['#bankroll-compare-cycle-days-b', '30'],
        ] as const) {
            act(() => {
                setInputValue(requireInput(container.querySelector(id)), value);
            });
        }
    }

    it('shows no closed-form figure without bands, even with a cycle entered (PT-82 step 5)', () => {
        renderView(root, container);
        enterProjectionInputs();
        act(() => {
            setInputValue(
                requireInput(
                    container.querySelector('#bankroll-cycle-multiple-a'),
                ),
                '3',
            );
        });
        act(() => {
            setInputValue(
                requireInput(container.querySelector('#bankroll-cycle-days-a')),
                '30',
            );
        });

        expect(container.textContent).not.toContain(OWN_GROWTH);
        expect(container.textContent).not.toContain('3,645,000');
    });

    it('shows no closed-form figure beside bands until a cycle is entered, not one built from the reinvest fraction (PT-82 step 5)', () => {
        renderView(root, container);
        enterProjectionInputs();
        succeedProjection();

        expect(container.textContent).toContain('1.4×');
        expect(container.textContent).toContain(
            '$650 a month is less than the $680 for an eval and its activation within 7 days, so you can lose an eval that you passed.',
        );
        expect(infoText(container, PROJECTION_TITLE)).toContain(
            TEST_ASSUMPTIONS_TEXT,
        );
        expect(container.textContent).not.toContain(OWN_GROWTH);
        expect(container.textContent).not.toContain(
            '× 2 every 21 trading days',
        );
    });

    it('says in place of the figures that the budget buys nothing', () => {
        renderView(root, container);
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
        renderView(root, container);
        enterProjectionInputs();
        act(() => {
            setInputValue(
                requireInput(
                    container.querySelector('#bankroll-cycle-multiple-a'),
                ),
                '3',
            );
        });
        act(() => {
            setInputValue(
                requireInput(container.querySelector('#bankroll-cycle-days-a')),
                '30',
            );
        });
        succeedProjection();

        expect(container.textContent).toContain(OWN_GROWTH);
        expect(container.textContent).toContain('× 3 every 30 trading days');
        expect(container.textContent).toContain('$3,645,000');
        expect(container.textContent).not.toContain(
            '× 2 every 21 trading days',
        );
    });

    it('draws the month-end bands and a table with a row per month in place of one final-day figure (PT-82 step 1)', async () => {
        renderView(root, container);
        enterProjectionInputs();
        await act(async () => {
            succeedProjection();
            await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/MonthEndChart');
        });
        openFolds(container);

        const table = container.querySelector(
            'table[aria-label="Bankroll per month"]',
        );
        expect(table).not.toBeNull();
        const rows = [...(table?.querySelectorAll(':scope tbody tr') ?? [])];
        expect(rows).toHaveLength(3);
        expect(container.textContent).not.toContain(
            'Do not set a budget on these figures',
        );
        expect(infoText(container, PROJECTION_TITLE)).toContain(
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
        renderView(root, container);
        enterProjectionInputs();
        succeedProjection();
        openFolds(container);
        expect(
            container.querySelector('table[aria-label="Bankroll per month"]'),
        ).not.toBeNull();

        act(() => {
            setInputValue(
                requireInput(container.querySelector('#bankroll-bankroll')),
                '',
            );
        });

        expect(
            container.querySelector('table[aria-label="Bankroll per month"]'),
        ).toBeNull();
        expect(container.textContent).not.toContain('$910');
    });

    it('shows no look ahead and no risk comparison while a shared limit is refused', () => {
        renderView(root, container);
        enterTwoStrategiesInputs();
        succeedProjection();
        succeedTwoStrategies();
        const [projection, strategies] = [vi.fn(), vi.fn()];
        for (const [index, spy] of [
            [1, projection],
            [2, strategies],
        ] as const) {
            const instance = toolsWorkerBox.instances[index];
            if (instance) instance.runSpy = spy;
        }
        const figuresOf = (section: string) =>
            container.querySelectorAll(
                `:scope section[aria-labelledby="${CSS.escape(section)}"] dd`,
            ).length;

        for (const [field, refused] of [
            ['#bankroll-monthly-budget', '0.5'],
            ['#bankroll-round-budget', '0.5'],
            ['#bankroll-capacity', '200'],
            ['#bankroll-payout-lag', '900'],
            ['#bankroll-reinvest', '150'],
        ] as const) {
            for (const section of [
                'bankroll-projection-heading',
                'bankroll-two-strategies-heading',
            ]) {
                expect(figuresOf(section)).toBeGreaterThan(0);
            }
            const input = requireInput(container.querySelector(field));
            act(() => {
                setInputValue(input, refused);
            });
            for (const section of [
                'bankroll-projection-heading',
                'bankroll-two-strategies-heading',
            ]) {
                expect(figuresOf(section)).toBe(0);
                expect(sectionTextOf(container, section)).toContain(
                    'Correct the marked field',
                );
            }
            act(() => {
                setInputValue(input, '');
            });
        }
        expect(projection).not.toHaveBeenCalled();
        expect(strategies).not.toHaveBeenCalled();
    });

    it('shows no what-if rows while one of their lists is refused', () => {
        renderView(root, container);
        for (const [id, value] of [
            ['#bankroll-bankroll', '5000'],
            ['#bankroll-levers-risks', '0'],
        ] as const) {
            act(() => {
                setInputValue(requireInput(container.querySelector(id)), value);
            });
        }
        const instance = toolsWorkerBox.instances[4];
        const runSpy = vi.fn();
        if (instance) instance.runSpy = runSpy;
        act(() => {
            setInputValue(
                requireInput(
                    container.querySelector('#bankroll-levers-trades-per-day'),
                ),
                '1, 2',
            );
        });
        expect(runSpy).not.toHaveBeenCalled();
        expect(sectionTextOf(container, 'bankroll-levers-heading')).toContain(
            'Correct the marked field',
        );
    });

    it('sends the entered round budget in the projection request (PT-82 step 3)', () => {
        renderView(root, container);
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

    it('prices the Setup batch from the distribution of its own attempts that sets the affordable attempts', () => {
        renderView(root, container);
        const setupInstance = toolsWorkerBox.instances[0];
        const runSpy = vi.fn();
        if (setupInstance) setupInstance.runSpy = runSpy;
        act(() => {
            setInputValue(
                requireInput(container.querySelector('#bankroll-bankroll')),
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
        renderView(root, container);
        const budgetInput = requireInput(
            container.querySelector('#bankroll-bankroll'),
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
        renderView(root, container);
        const startInput = requireInput(
            container.querySelector('#bankroll-bankroll'),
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
            'Enter your bankroll and how far to look ahead.',
        );
        expect(container.querySelector('[role="alert"]')?.textContent).toBe(
            'toolsWorker: no plan for the requested firm and serial',
        );
    });

    it('shows the Projection card computing indicator and skeletons, not asking for inputs, while its filled-in request runs', () => {
        renderView(root, container);
        const startInput = requireInput(
            container.querySelector('#bankroll-bankroll'),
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
            'Enter your bankroll and how far to look ahead.',
        );
    });

    it('clears the Setup card failure banner once the budget is cleared, since no request is current (PT-62a LOW)', () => {
        renderView(root, container);
        const budgetInput = requireInput(
            container.querySelector('#bankroll-bankroll'),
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

    it('does not request a Batch price while the attempts are still simulated for the latest inputs', () => {
        renderView(root, container);
        const budgetInput = requireInput(
            container.querySelector('#bankroll-bankroll'),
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
        renderView(root, container);
        const horizonInput = requireInput(
            container.querySelector('#bankroll-horizon'),
        );
        act(() => {
            setInputValue(horizonInput, '-1');
        });
        expect(horizonInput.value).toBe('-1');
    });

    it('does not double-fire the projection request when run() itself triggers a Running re-render', () => {
        renderView(root, container);
        act(() => {
            setInputValue(
                requireInput(container.querySelector('#bankroll-bankroll')),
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

    it.each([
        [null, EVAL_RULE_NOTE, LADDER_NOTE],
        [LADDER, LADDER_NOTE, EVAL_RULE_NOTE],
    ])(
        'names the eval ladder on the two-risk comparison only when one is applied (%#)',
        (policy, shown, hidden) => {
            currentState.evalDayPolicy = policy;
            renderView(root, container);
            enterTwoStrategiesInputs();
            const text = sectionTextOf(
                container,
                'bankroll-two-strategies-heading',
            );
            expect(text).toContain(shown);
            expect(text).not.toContain(hidden);
        },
    );

    it.each([
        [null, BankrollLeverKind.Risk, EVAL_RULE_NOTE, LADDER_NOTE],
        [LADDER, BankrollLeverKind.Risk, LADDER_NOTE, EVAL_RULE_NOTE],
        [LADDER, BankrollLeverKind.TradesPerDay, LADDER_NOTE, EVAL_RULE_NOTE],
        [
            LADDER,
            BankrollLeverKind.RequestSize,
            'Amounts and points show',
            LADDER_NOTE,
        ],
    ])(
        'names the eval ladder on the what-if card only when one is applied and a risk or trades row is shown (%#)',
        (policy, kind, shown, hidden) => {
            currentState.evalDayPolicy = policy;
            renderView(root, container);
            for (const [id, value] of [
                ['#bankroll-bankroll', '5000'],
                ['#bankroll-levers-risks', '300'],
            ] as const) {
                act(() => {
                    setInputValue(
                        requireInput(container.querySelector(id)),
                        value,
                    );
                });
            }
            act(() => {
                toolsWorkerBox.instances[4]?.setState({
                    phase: RealToolsWorkerPhase.Succeeded,
                    result: {
                        kind: ToolsResponseKind.Levers,
                        rows: [
                            {
                                deltaEvPerAttempt: 5,
                                deltaLossProbability: null,
                                deltaMonthlyNet: 40,
                                deltaPassProbability: 0,
                                evPerAttempt: 50,
                                kind,
                                label:
                                    kind === BankrollLeverKind.RequestSize
                                        ? null
                                        : BankrollLeverLabel.ConflictsWithHardRule3,
                                lossRisk: 0.2,
                                monthlyNet: 540,
                                passProbability: 0.6,
                                value: 3,
                            },
                        ],
                        runId: 1,
                    },
                });
            });
            const text = sectionTextOf(container, 'bankroll-levers-heading');
            expect(text).toContain(shown);
            expect(text).not.toContain(hidden);
        },
    );

    describe('TwoStrategiesCard (PT-62b)', () => {
        it('requests a TwoStrategies price once both strategies and a start/horizon are typed, says that the alternate risk is not in the rules, and renders both bands', () => {
            renderView(root, container);
            act(() => {
                setInputValue(
                    requireInput(container.querySelector('#bankroll-bankroll')),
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
            act(() => {
                setInputValue(
                    requireInput(container.querySelector('#bankroll-risk-b')),
                    '500',
                );
            });

            expect(
                sectionTextOf(container, 'bankroll-two-strategies-heading'),
            ).toContain(
                'Another risk than now does not follow the standard rules for evals.',
            );
            const instance = toolsWorkerBox.instances[2];
            expect(instance).toBeDefined();
            const runSpy = vi.fn();
            if (instance) instance.runSpy = runSpy;
            act(() => {
                setInputValue(
                    requireInput(container.querySelector('#bankroll-risk-b')),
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
            const basis = infoText(container, 'Your risk against another one');
            expect(basis.split(TEST_ASSUMPTIONS_TEXT)).toHaveLength(3);
            expect(basis).toContain('You hold at most 3 at once');
            expect(container.textContent).toContain('$4,500');
            expect(container.textContent).toContain('$12,000');

            expect(container.textContent).toContain('1.2×');
            expect(container.textContent).toContain('1.8×');
            expect(container.textContent).not.toContain(OWN_GROWTH);
        });

        it('prints one 5x cycle of 60 days against chained 3x cycles of 30 days as 25,000 against 45,000, labelled with the cycles it assumed (PT-82 step 4)', () => {
            renderView(root, container);
            enterTwoStrategiesInputs();
            enterCycles();
            succeedTwoStrategies();

            const figures = [...container.querySelectorAll('dt')]
                .filter((term) => term.textContent === OWN_GROWTH)
                .map((term) => term.parentElement?.textContent);
            expect(figures).toEqual([
                expect.stringContaining(
                    '$25,000× 5 every 60 trading days, not a forecast',
                ),
                expect.stringContaining(
                    '$45,000× 3 every 30 trading days, not a forecast',
                ),
            ]);
        });

        it('hides the closed-form figures without bands or while either cycle is incomplete (PT-82 step 5)', () => {
            renderView(root, container);
            enterTwoStrategiesInputs();
            enterCycles();
            expect(container.textContent).not.toContain('$25,000');

            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector(
                            '#bankroll-compare-cycle-days-b',
                        ),
                    ),
                    '',
                );
            });
            succeedTwoStrategies();
            expect(container.textContent).not.toContain('$45,000');
        });

        it('sends the entered capacity, monthly budget, payout lag and round budget with the two-strategies request instead of null, null, 0 and null (PT-82 step 4)', () => {
            renderView(root, container);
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
            renderView(root, container);
            act(() => {
                setInputValue(
                    requireInput(container.querySelector('#bankroll-bankroll')),
                    '5000',
                );
            });
            act(() => {
                setInputValue(
                    requireInput(container.querySelector('#bankroll-horizon')),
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
                    requireInput(container.querySelector('#bankroll-risk-b')),
                    '500',
                );
            });

            expect(runSpy).toHaveBeenCalledTimes(1);
        });
    });

    describe('BatchCard (PT-62b)', () => {
        it('requests a Batch price for a user-typed attempt count and shows the EV, funded-value ratio', () => {
            renderView(root, container);
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-batch-attempts'),
                    ),
                    '40',
                );
            });

            const instance = toolsWorkerBox.instances[6];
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
            expect(container.textContent).not.toContain('22%');
            expect(container.textContent).toContain('1.70');
        });

        it('does not double-fire the worker request when run() itself triggers a Running re-render (PT-62b CRITICAL runId-in-key fix)', () => {
            renderView(root, container);
            act(() => {
                setInputValue(
                    requireInput(
                        container.querySelector('#bankroll-batch-attempts'),
                    ),
                    '40',
                );
            });

            const instance = toolsWorkerBox.instances[6];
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
            renderView(root, container);
            act(() => {
                setInputValue(
                    requireInput(container.querySelector('#bankroll-bankroll')),
                    '5000',
                );
            });
            act(() => {
                setInputValue(
                    requireInput(container.querySelector('#bankroll-risk-b')),
                    '500',
                );
            });

            const instance = toolsWorkerBox.instances[3];
            expect(instance).toBeDefined();
            const runSpy = vi.fn();
            if (instance) instance.runSpy = runSpy;
            act(() => {
                setInputValue(
                    requireInput(container.querySelector('#bankroll-risk-b')),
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
            renderView(root, container);
            act(() => {
                setInputValue(
                    requireInput(container.querySelector('#bankroll-bankroll')),
                    '5000',
                );
            });
            act(() => {
                setInputValue(
                    requireInput(container.querySelector('#bankroll-risk-b')),
                    '500',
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
                    requireInput(container.querySelector('#bankroll-risk-b')),
                    '600',
                );
            });

            expect(runSpy).toHaveBeenCalledTimes(1);
        });
    });

    describe('LeversCard (PT-62b)', () => {
        it('requests Levers for the typed candidate lists and labels risk and trades-per-day rows as conflicting with Hard Rule 3', () => {
            renderView(root, container);
            act(() => {
                setInputValue(
                    requireInput(container.querySelector('#bankroll-bankroll')),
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

            const instance = toolsWorkerBox.instances[4];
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
                                deltaLossProbability: null,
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
                                deltaLossProbability: null,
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
                'Rows with another risk or number of trades do not follow the standard rules for evals.',
            );
            expect(container.textContent).toContain('$40');
            expect(container.textContent).toContain('20%');
        });

        it('formats a Risk row value as currency and a TradesPerDay row value as a plain count (PT-62b review MEDIUM fix)', () => {
            renderView(root, container);
            act(() => {
                setInputValue(
                    requireInput(container.querySelector('#bankroll-bankroll')),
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

            const instance = toolsWorkerBox.instances[4];
            expect(instance).toBeDefined();

            act(() => {
                instance?.setState({
                    phase: RealToolsWorkerPhase.Succeeded,
                    result: {
                        kind: ToolsResponseKind.Levers,
                        rows: [
                            {
                                deltaEvPerAttempt: 5,
                                deltaLossProbability: null,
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
                                deltaLossProbability: null,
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
            const names = rows.map((row) => row.cells[0]?.textContent);
            expect(names).toContain('Risk per trade: $300');
            expect(names).toContain('Trades per day: 2');
        });

        it('does not double-fire the worker request when run() itself triggers a Running re-render (PT-62b CRITICAL runId-in-key fix)', () => {
            renderView(root, container);
            act(() => {
                setInputValue(
                    requireInput(container.querySelector('#bankroll-bankroll')),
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
                        container.querySelector('#bankroll-levers-risks'),
                    ),
                    '200,300,400',
                );
            });

            expect(runSpy).toHaveBeenCalledTimes(1);
        });
    });
});

describe('BankrollView panels: one place per value, skeletons while computing', () => {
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

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        toolsWorkerBox.instances = [];
        currentState.evalDayPolicy = null;
        currentState.isPending = false;
        currentState.result = fakeSimOutputs();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        renderView(root, container);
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

    function type(id: string, value: string): void {
        act(() => {
            setInputValue(requireInput(container.querySelector(id)), value);
        });
    }

    it('starts with six fields at most in view and folds the rest away', () => {
        act(() => root.unmount());
        root = createRoot(container);
        act(() => {
            root.render(<BankrollView />);
        });
        expect(container.querySelectorAll('input')).toHaveLength(4);
        expect(
            [...container.querySelectorAll('[role="tab"]')].map(
                (tab) => tab.textContent,
            ),
        ).toEqual(['Look ahead', '2 risks', 'What if', 'Attempts']);
    });

    it('asks for the bankroll and the risk of the other strategy only once', () => {
        const labels = [
            ...container.querySelectorAll('[data-slot="field-label"]'),
        ].map((label) => label.textContent);
        expect(
            labels.filter((label) => label.startsWith('Bankroll')),
        ).toHaveLength(1);
        expect(
            labels.filter((label) => label.startsWith('Risk B')),
        ).toHaveLength(1);
        expect(
            labels.filter((label) => label.startsWith('Look ahead')),
        ).toHaveLength(1);
    });

    it.each(SECTIONS.filter((id) => id !== 'bankroll-setup-heading'))(
        'asks for its inputs in one line in %s, without figures',
        (headingId) => {
            const section = sectionOf(headingId);
            expect(section.textContent).toContain('Enter ');
            expect(section.querySelector('dl')).toBeNull();
            expect(section.querySelector('[data-slot="skeleton"]')).toBeNull();
            expect(section.textContent).not.toContain(NOT_APPLICABLE);
        },
    );

    it('names the marked field instead of asking again when a value is impossible', () => {
        type('#bankroll-bankroll', '-10');
        type('#bankroll-horizon', '99999');
        const section = sectionOf('bankroll-projection-heading');
        expect(section.textContent).toContain(
            'Correct the marked field to see the result.',
        );
        expect(section.textContent).not.toContain('Enter your bankroll');
        expect(
            sectionOf('bankroll-setup-heading').querySelectorAll(
                '[role="alert"]',
            ),
        ).toHaveLength(2);
    });

    it('asks for a bankroll on the first card and shows what is known', () => {
        const section = sectionOf('bankroll-setup-heading');
        expect(section.textContent).toContain(
            'Enter your bankroll to see what you can do with it.',
        );
        expect(statStripValue(section, 'Attempts you can buy')).toBeUndefined();
        expect(section.textContent).toContain('Attempt cost');
    });

    it.each([
        {
            enter: () => {
                type('#bankroll-bankroll', '5000');
            },
            headingId: 'bankroll-setup-heading',
            index: 0,
        },
        {
            enter: () => {
                type('#bankroll-bankroll', '5000');
                type('#bankroll-horizon', '180');
            },
            headingId: 'bankroll-projection-heading',
            index: 1,
        },
        {
            enter: () => {
                type('#bankroll-bankroll', '5000');
                type('#bankroll-horizon', '60');
                type('#bankroll-risk-b', '500');
            },
            headingId: 'bankroll-two-strategies-heading',
            index: 2,
        },
        {
            enter: () => {
                type('#bankroll-batch-attempts', '40');
            },
            headingId: 'bankroll-batch-heading',
            index: 6,
        },
        {
            enter: () => {
                type('#bankroll-bankroll', '5000');
                type('#bankroll-risk-b', '500');
            },
            headingId: 'bankroll-same-ev-heading',
            index: 3,
        },
        {
            enter: () => {
                type('#bankroll-bankroll', '5000');
                type('#bankroll-levers-risks', '200, 300');
            },
            headingId: 'bankroll-levers-heading',
            index: 4,
        },
        {
            enter: () => {
                type('#bankroll-curve-budgets', '5000, 10000');
            },
            headingId: 'bankroll-spend-payout-curve-heading',
            index: 5,
        },
    ])(
        'shows skeletons shaped like the result in $headingId while it computes, never a zero dollar, zero percent or n/a placeholder',
        ({ enter, headingId, index }) => {
            enter();
            runWorker(index);
            const results = sectionOf(headingId);
            expect(
                results.querySelectorAll('[data-slot="skeleton"]').length,
            ).toBeGreaterThan(0);
            const text = results.textContent;
            expect(text).not.toMatch(/\$0(?![\d,.])/);
            expect(text).not.toMatch(/(?<![\d.])0\.0%/);
            expect(text).not.toContain(NOT_APPLICABLE);
        },
    );
});
