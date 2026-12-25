import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { type SimOutputs } from '~/lib/prop-calculator/simulator';

import { hasComputingIndicator } from '../computingIndicator';
import { statStripValue } from '../statStripValue';
import { CardWithFields } from './CardWithFields';

interface Harness {
    availableCents: null | number;
    baseError: null | string;
    maxAttempts: number;
    result: null | SimOutputs;
    workerState: WorkerStateStub;
}

interface WorkerStateStub {
    phase: string;
    reason?: string;
}

const harness = vi.hoisted((): Harness => ({
    availableCents: null,
    baseError: null,
    maxAttempts: 1,
    result: null,
    workerState: { phase: 'idle' },
}));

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
                    summary: {
                        query: () => ({
                            data:
                                harness.availableCents === null
                                    ? undefined
                                    : {
                                          availableCents:
                                              harness.availableCents,
                                      },
                        }),
                    },
                },
                rulebook: {
                    get: { query: () => ({ data: undefined }) },
                },
            },
        },
    });
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({
        useCalculatorInputs: () => ({
            state: {
                ...defaultCalculatorState(),
                maxAttempts: harness.maxAttempts,
            },
        }),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollAttempts',
    () => ({
        useBankrollAttempts: () => ({
            outcomes: harness.result,
            state: attemptsState(),
        }),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useToolsRequest',
    () => ({
        useToolsRequest: () => ({
            cancel: vi.fn(),
            run: vi.fn(),
            state: harness.workerState,
        }),
    }),
);

const { SetupCard } =
    await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/SetupCard');

function attemptsState(): WorkerStateStub {
    if (harness.baseError !== null) {
        return { phase: 'failed', reason: harness.baseError };
    }
    return { phase: harness.result === null ? 'running' : 'succeeded' };
}

const TWO_POINT_NETS = [900, -100, -100, -100, -100];
const NEGATIVE_EDGE_NETS = [100, -100, -100, -100, -100];

function simOutputs(netValues: readonly number[]): SimOutputs {
    return {
        attemptPassProbability: 0.6,
        attemptPaysProbability: 0.2,
        costPerAttempt: 100,
        estimates: {
            attemptPassProbability: { standardError: 0.01 },
            attemptPaysProbability: { standardError: 0.01 },
            expectedMonthlyNet: { standardError: 20 },
            expectedNetPerAttempt: { standardError: 5 },
        },
        expectedNetPerAttempt: 100,
        netValues,
    } as unknown as SimOutputs;
}

describe('SetupCard budget check (PT-81 steps 1 and 4)', () => {
    let root: Root;
    let container: HTMLElement;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.availableCents = null;
        harness.baseError = null;
        harness.maxAttempts = 1;
        harness.workerState = { phase: 'idle' };
        harness.result = simOutputs(TWO_POINT_NETS);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    function render(query = ''): void {
        act(() => {
            root.render(<CardWithFields card={SetupCard} query={query} />);
        });
    }

    function alerts(): string[] {
        return [...container.querySelectorAll('[role="alert"]')].map(
            (element) => element.textContent,
        );
    }

    function statuses(): string[] {
        return [...container.querySelectorAll('[role="status"]')].map(
            (element) => element.textContent,
        );
    }

    function budgetStatus(): Element | undefined {
        return [...container.querySelectorAll('[role="status"]')].find(
            (element) => element.textContent.startsWith('You need at least'),
        );
    }

    it('tells a user below the threshold budget how much they need, with the attempts and a status icon in the default ink', () => {
        render('bkb=500&bkt=0.05');
        const sentence = statuses().find((text) =>
            text.startsWith('You need at least'),
        );
        expect(sentence).toBe(
            'You need at least $4,300 (43 attempts) for the chance of a loss you accept',
        );
        expect(budgetStatus()?.querySelector('svg')).not.toBeNull();
        expect(budgetStatus()?.outerHTML).not.toMatch(
            /(?:text|bg)-(?:success|warning|destructive|danger)/,
        );
    });

    it('repeats the figure the minimum budget card shows', () => {
        render('bkb=500&bkt=0.05');
        const cardValue =
            statStripValue(container, 'Bankroll you need')?.textContent ?? '';
        const match = /^(\$[\d,]+) \((\d+) attempts\)$/.exec(cardValue);
        expect(match).not.toBeNull();
        expect(statuses()).toContain(
            `You need at least ${match?.[1] ?? ''} (${match?.[2] ?? ''} attempts) for the chance of a loss you accept`,
        );
    });

    it('shows nothing when the budget is at or above the minimum', () => {
        render('bkb=1000000&bkt=0.05');
        expect(alerts()).toEqual([]);
        expect(budgetStatus()).toBeUndefined();
        expect(container.textContent).not.toContain('you need at least');
    });

    it('keeps the existing texts without a threshold', () => {
        render('bkb=500');
        expect(alerts()).toEqual([]);
        expect(
            statStripValue(container, 'Bankroll you need')?.textContent,
        ).toContain('Not available');
    });

    it('keeps the existing no-edge text with no positive edge', () => {
        harness.result = simOutputs(NEGATIVE_EDGE_NETS);
        render('bkb=500&bkt=0.05');
        expect(alerts()).toEqual([]);
        expect(container.textContent).toContain('You lose money on average.');
    });

    it('notes that the figures treat each trial as one attempt when max attempts is 3', () => {
        harness.maxAttempts = 3;
        render();
        expect(container.textContent).toContain(
            'Your inputs allow 3 attempts, but these figures count one attempt at a time.',
        );
    });

    it('shows no such note when max attempts is 1', () => {
        render();
        expect(container.textContent).not.toContain('max attempts is');
    });

    function availableBankrollButton(): HTMLButtonElement | undefined {
        return [...container.querySelectorAll('button')].find((button) =>
            button.textContent.startsWith('Use $'),
        );
    }

    it('offers the available bankroll as the budget when it is positive', () => {
        harness.availableCents = 250_000;
        render();
        expect(availableBankrollButton()?.textContent).toBe('Use $2,500');
    });

    it('does not offer a negative or zero available bankroll as the budget', () => {
        harness.availableCents = -132_300;
        render();
        expect(availableBankrollButton()).toBeUndefined();

        harness.availableCents = 0;
        render();
        expect(availableBankrollButton()).toBeUndefined();
    });

    const LOSS_LABEL = 'Chance of a loss after 5 attempts';

    function isSkeleton(label: string): boolean {
        return (
            statStripValue(container, label)?.querySelector(
                '[data-slot="skeleton"]',
            ) != null
        );
    }

    it('shows only the batch figure as a skeleton while the batch prices, and the figures already known, never n/a', () => {
        harness.workerState = { phase: 'running' };
        render('bkb=500');
        expect(isSkeleton(LOSS_LABEL)).toBe(true);
        expect(isSkeleton('Attempts you can buy')).toBe(false);
        expect(
            statStripValue(container, 'Attempts you can buy')?.textContent,
        ).toBe('5');
        expect(isSkeleton('Chance of no payout in 5 attempts')).toBe(false);
        expect(isSkeleton('Attempt cost')).toBe(false);
        expect(statStripValue(container, 'Attempt cost')?.textContent).toBe(
            '$100',
        );
        expect(container.textContent).not.toContain('n/a');
    });

    it('shows the budget figures as skeletons before the batch request is dispatched', () => {
        render('bkb=500');
        expect(isSkeleton(LOSS_LABEL)).toBe(true);
        expect(container.textContent).not.toContain('n/a');
    });

    it('shows the budget figures, not skeletons, once the batch request has failed', () => {
        harness.workerState = { phase: 'failed', reason: 'worker failed' };
        render('bkb=500');
        expect(isSkeleton('Attempts you can buy')).toBe(false);
        expect(
            statStripValue(container, 'Attempts you can buy')?.textContent,
        ).toBe('5');
        expect(alerts()).toEqual(['worker failed']);
    });

    it('holds the place of the usual outcome note while the base simulation runs', () => {
        harness.result = null;
        render('bkb=500');
        expect(
            container.querySelector(
                ':scope .app-status-row [data-slot="skeleton"][aria-hidden="true"]',
            )?.textContent,
        ).toBe('You lose money on average.');
        expect(container.textContent).not.toContain('n/a');
        expect(container.textContent).not.toContain('$0');
    });

    it('shows no skeleton once the base simulation has failed', () => {
        harness.result = null;
        harness.baseError = 'the simulation failed';
        render('bkb=500');
        expect(container.querySelector('[data-slot="skeleton"]')).toBeNull();
        expect(statStripValue(container, 'Attempt cost')).toBeUndefined();
        expect(alerts()).toEqual(['the simulation failed']);
    });

    it('shows 0 attempts without waiting for a price when the bankroll buys none', () => {
        render('bkb=50&bkt=0.05');
        expect(
            statStripValue(container, 'Attempts you can buy')?.textContent,
        ).toBe('0');
        expect(hasComputingIndicator(container)).toBe(false);
    });

    it('asks for a budget instead of showing n/a budget figures without one', () => {
        render();
        expect(container.textContent).toContain(
            'Enter your bankroll to see what you can do with it.',
        );
        expect(
            statStripValue(container, 'Attempts you can buy'),
        ).toBeUndefined();
        expect(statStripValue(container, 'Attempt cost')?.textContent).toBe(
            '$100',
        );
    });
});
