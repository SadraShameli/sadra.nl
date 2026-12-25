import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type {
    FundedSweepProgress,
    FundedSweepResult,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/fundedSweepWorkerMessages';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { FundedColumn } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/fundedOptimizer/FundedColumn';
import { type CalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';
import { WorkerTaskPhase } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/workerTaskState';
import { Locale } from '~/lib/i18n/Locale';
import { findFirm, FirmId, serializePlanId } from '~/lib/prop-calculator';
import { SizingObjective } from '~/lib/prop-calculator/advisor';
import { InstrumentSymbol, TopStepVariant } from '~/lib/prop-calculator/core';
import {
    FundedCandidateBuildKind,
    fundedCandidateLabelText,
    FundedCandidateRefusal,
    fundedRowHeaders,
    fundedRowStandardErrors,
    fundedSortDescription,
    FundedSortKey,
    type FundedSweepRow,
    sortFundedResults,
} from '~/lib/prop-calculator/optimize';
import { simulate } from '~/lib/prop-calculator/simulator';

import { DUTCH_ENGINE_TEXT, ENGINE_TEXT } from '../../../stubs/engineText';
import { flatLabel, labelText } from '../../../stubs/fundedCandidateLabels';
import { withMessages } from '../../../stubs/withMessages';
import { infoText } from './infoPopover';
import { clickColumnHeader } from './tableSorting';

vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({
        data: null,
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
                    get: { query: () => ({ data: undefined }) },
                },
            },
        },
    });
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading',
    () => ({
        ToolPageHeading: renderNothing,
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/InputsSummary',
    () => ({
        InputsSummary: renderNothing,
    }),
);

const currentState = vi.hoisted(() => ({
    state: null as CalculatorState | null,
}));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({
        ObjectiveQueryFailure: {
            BankrollSummary: 'bankroll-summary',
            Rulebook: 'rulebook',
        },
        useCalculatorActions: () => ({ dispatch: vi.fn() }),
        useCalculatorInputs: () => ({ state: currentState.state }),
        useObjectiveChoice: () => ({
            automaticBasis: null,
            queryFailure: null,
        }),
    }),
);

const sweepBox = vi.hoisted(() => ({
    phase: 'running',
    progress: null as FundedSweepProgress | null,
    reason: null as null | string,
    result: null as FundedSweepResult | null,
}));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/fundedOptimizer/useFundedSweep',
    () => ({
        useFundedSweep: () => ({
            phase: sweepBox.phase,
            progress: sweepBox.progress,
            reason: sweepBox.reason,
            result: sweepBox.result,
        }),
    }),
);

function renderNothing(): null {
    return null;
}

const { FundedOptimizerView } =
    await import('~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/funded-optimizer/FundedOptimizerView');

const TRIALS = 20;

const SHOWN_ORDER = [
    FundedColumn.Policy,
    FundedColumn.MonthlyNet,
    FundedColumn.CycleNet,
    FundedColumn.Survivors,
    FundedColumn.Bust,
    FundedColumn.MonthlyPaidOut,
    FundedColumn.StillOpen,
] as const;

function topStepPlan() {
    const plan = findFirm(FirmId.TopStep)?.findPlanBySerial(
        serializePlanId({
            accountSize: 50_000,
            firm: FirmId.TopStep,
            variant: TopStepVariant.StandardStandard,
        }),
    );
    if (plan === undefined || plan === null) {
        throw new Error('expected the TopStep 50K Standard/Standard plan');
    }
    return plan;
}

const PLAN = topStepPlan();

function simulated(riskPerTrade: number) {
    return simulate({
        fundedHorizonDays: 20,
        liveTransferHazard: undefined,
        maxEvalDays: 20,
        plan: PLAN,
        riskPerTrade,
        rrRatio: 2,
        seed: 1,
        tradesPerDay: 4,
        trials: TRIALS,
        winrate: 0.5,
    });
}

const ROWS: FundedSweepRow[] = [
    {
        candidate: { label: flatLabel(200), overrides: {} },
        out: simulated(200),
    },
    {
        candidate: { label: flatLabel(400), overrides: {} },
        out: simulated(400),
    },
];

function built(flatsBelowOneContract: number[] = []): FundedSweepResult {
    return {
        flatsBelowOneContract,
        kind: FundedCandidateBuildKind.Built,
        placedFlats: [],
        rows: ROWS,
    };
}

function stateWith(patch: Partial<CalculatorState> = {}): CalculatorState {
    return {
        ...defaultCalculatorState(),
        plan: PLAN,
        trials: TRIALS,
        ...patch,
    };
}

describe('FundedOptimizerView renders the sweep table (F-27 (3), (5), (7), (10))', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(
        patch: Partial<CalculatorState> = {},
        result: FundedSweepResult | null = built(),
    ): void {
        currentState.state = stateWith(patch);
        sweepBox.result = result;
        sweepBox.phase =
            result === null ? WorkerTaskPhase.Running : WorkerTaskPhase.Done;
        act(() => {
            root.render(<FundedOptimizerView />);
        });
    }

    function rankingInfo(): string {
        return infoText(container, 'Ways to trade a funded account');
    }

    function headerTexts(): string[] {
        return [...container.querySelectorAll(':scope thead th')].map(
            (header) => header.textContent,
        );
    }

    function rowTexts(): string[][] {
        return [
            ...container.querySelectorAll<HTMLTableRowElement>(
                ':scope tbody tr',
            ),
        ].map((row) => [...row.cells].map((cell) => cell.textContent));
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        sweepBox.phase = WorkerTaskPhase.Running;
        sweepBox.progress = null;
        sweepBox.reason = null;
        sweepBox.result = null;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        currentState.state = null;
        vi.unstubAllGlobals();
    });

    it('prints the headers of the shared list and one row per policy in the ranked order', () => {
        render();
        const headers = fundedRowHeaders(ENGINE_TEXT);
        expect(headerTexts()).toStrictEqual(
            SHOWN_ORDER.map((column) => headers[column]),
        );
        const ranked = sortFundedResults(ROWS, FundedSortKey.Monthly).map(
            (row) => labelText(row.candidate.label),
        );
        expect(rowTexts().map((cells) => cells[0])).toStrictEqual(ranked);
    });

    it('shows the standard error beside every estimated column, never only the monthly net', () => {
        render();
        const ranked = sortFundedResults(ROWS, FundedSortKey.Monthly);
        const shown = rowTexts();
        for (const [index, row] of ranked.entries()) {
            const errors = fundedRowStandardErrors(
                ENGINE_TEXT,
                row.out,
                TRIALS,
            );
            const cells = shown[index] ?? [];
            expect(cells).toHaveLength(fundedRowHeaders(ENGINE_TEXT).length);
            expect(cells[0]).toBe(labelText(row.candidate.label));
            for (const [index, column] of SHOWN_ORDER.entries()) {
                const error = errors[column] ?? null;
                if (error === null || column === FundedColumn.Survivors) {
                    continue;
                }
                expect(cells[index]).toContain(` ± ${error}`);
            }
            expect(cells.filter((cell) => cell.includes(' ± '))).toHaveLength(
                fundedRowHeaders(ENGINE_TEXT).length - 1,
            );
        }
    });

    it('writes the engine headers, policy labels and figures in Dutch for a Dutch reader', () => {
        currentState.state = stateWith();
        sweepBox.result = built();
        sweepBox.phase = WorkerTaskPhase.Done;
        act(() => {
            root.render(withMessages(Locale.Dutch, <FundedOptimizerView />));
        });

        expect(headerTexts()).toStrictEqual([
            'Risico per trade',
            'Netto per maand',
            'Netto per cyclus',
            'Kans funded blijven',
            'Verloren in funded',
            'Netto zonder open payouts',
            'Nog open aan het einde',
        ]);
        const ranked = sortFundedResults(ROWS, FundedSortKey.Monthly);
        const [best] = ranked;
        if (best === undefined) throw new Error('expected a ranked row');
        const [shown] = rowTexts();
        expect(shown?.[0]).toBe(
            fundedCandidateLabelText(DUTCH_ENGINE_TEXT, best.candidate.label),
        );
        expect(shown?.[1]).toContain(
            DUTCH_ENGINE_TEXT.format.currency(best.out.expectedMonthlyNet),
        );
        expect(container.textContent).not.toContain('propEngine.');
        expect(container.textContent).not.toContain('error-text:');
    });

    it('sorts by the dollars of a figure from its header', () => {
        const [first, second] = ROWS;
        if (first === undefined || second === undefined) {
            throw new Error('expected two rows');
        }
        render(
            {},
            {
                flatsBelowOneContract: [],
                kind: FundedCandidateBuildKind.Built,
                placedFlats: [],
                rows: [
                    { ...first, out: { ...first.out, expectedNet: 1000 } },
                    { ...second, out: { ...second.out, expectedNet: 200 } },
                ],
            },
        );
        const header = fundedRowHeaders(ENGINE_TEXT)[1] ?? '';
        clickColumnHeader(container, header);
        expect(rowTexts().map((cells) => cells[2]?.split(' ', 1)[0])).toEqual([
            '$200',
            '$1,000',
        ]);
    });

    it('follows a new objective after a header was sorted', () => {
        render();
        clickColumnHeader(container, fundedRowHeaders(ENGINE_TEXT)[0] ?? '');
        render({ objective: SizingObjective.CycleCash });
        expect(rowTexts().map((cells) => cells[0])).toStrictEqual(
            sortFundedResults(ROWS, FundedSortKey.Cycle).map((row) =>
                labelText(row.candidate.label),
            ),
        );
    });

    it('ranks by cycle net under the cycle cash objective', () => {
        render({ objective: SizingObjective.CycleCash });
        const ranked = sortFundedResults(ROWS, FundedSortKey.Cycle).map((row) =>
            labelText(row.candidate.label),
        );
        expect(rowTexts().map((cells) => cells[0])).toStrictEqual(ranked);
    });

    it('prints the placement notes and the ranking description', () => {
        render(
            { instrument: InstrumentSymbol.NQ, stopPoints: 8 },
            built([150]),
        );
        const info = container.textContent;
        expect(info).toContain('$150 left out: less than one NQ contract');
        expect(info).toContain(
            fundedSortDescription(ENGINE_TEXT, FundedSortKey.Monthly, {
                fundedHorizonDays: 20,
                maxEvalDays: 20,
                plan: PLAN,
                riskPerTrade: 250,
                rrRatio: 2,
                seed: 1,
                tradesPerDay: 4,
                trials: TRIALS,
                winrate: 0.5,
            })
                .trim()
                .slice(0, 40),
        );
    });

    it('shows and explains who stays funded as a share of the simulations', () => {
        render();
        expect(rankingInfo()).toContain(
            `“Chance to stay funded” is the share of ${TRIALS} simulations that pass the eval and keep the account`,
        );
        expect(rankingInfo().length).toBeLessThan(160);
        for (const cells of rowTexts()) {
            expect(cells[3]).toMatch(/^[<>\d.]+% ± [\d.]+%$/u);
        }
    });

    it('says when the trial count was reduced to the sweep maximum', () => {
        render({ trials: 20_000 });
        expect(container.textContent).toContain(
            'Uses 5,000 simulations per row instead of 20,000',
        );
    });

    it('says nothing about trials when none were cut', () => {
        render();
        expect(container.textContent).not.toContain('trials reduced');
    });

    it('prints the live-transfer assumption and continuation notes once the hazard is an input', () => {
        render({ liveTransferHazard: 0.25 });
        expect(container.textContent).toContain('(your own guess)');
    });

    it('prints no live-transfer line without a hazard', () => {
        render({ liveTransferHazard: 0 });
        expect(container.textContent).not.toContain('(your own guess)');
    });

    it('shows how many of the policies are done while the sweep runs', () => {
        sweepBox.progress = { completed: 2, total: 6 };
        render({}, null);
        expect(container.textContent).toContain('2 of 6 compared');
        expect(
            container.querySelectorAll(':scope tbody [data-slot="skeleton"]')
                .length,
        ).toBeGreaterThan(0);
    });

    it('shows a loading state and no count before the first progress event', () => {
        render({}, null);
        expect(container.textContent).not.toContain('policies');
    });

    it('announces the progress count politely and marks the running region busy', () => {
        sweepBox.progress = { completed: 2, total: 6 };
        render({}, null);
        const status = [...container.querySelectorAll('[role="status"]')].find(
            (region) => region.textContent === '2 of 6 compared',
        );
        expect(status).toBeDefined();
        expect(
            container
                .querySelector('[aria-busy="true"]')
                ?.contains(status ?? null),
        ).toBe(true);
    });

    it('leaves the busy mark and the status role off the finished table', () => {
        render();
        expect(container.querySelector('[aria-busy="true"]')).toBeNull();
        expect(container.querySelector('[role="status"]')).toBeNull();
    });

    it.each([
        [
            {
                issues: 'flat: expected a number',
                kind: FundedCandidateRefusal.InvalidLists,
            },
            'These choices cannot be compared: flat: expected a number',
        ],
        [
            {
                flatsBelowOneContract: [],
                kind: FundedCandidateRefusal.NoCandidates,
            },
            'There is nothing to compare at this risk and stop.',
        ],
        [
            { kind: FundedCandidateRefusal.PercentNeedsStop, percent: [10] },
            'Choose an instrument and a stop first.',
        ],
    ] as const)(
        'says why a refused sweep has no table (%#)',
        (refusal, text) => {
            render(
                {},
                {
                    kind: FundedCandidateBuildKind.Refused,
                    refusal: refusal as never,
                },
            );
            expect(container.textContent).toContain(text);
            expect(container.querySelector('table')).toBeNull();
        },
    );

    it('shows a worker failure as the failure notice', () => {
        currentState.state = stateWith();
        sweepBox.reason = 'the worker crashed';
        sweepBox.phase = WorkerTaskPhase.Failed;
        act(() => {
            root.render(<FundedOptimizerView />);
        });
        expect(container.textContent).toContain('the worker crashed');
        expect(container.querySelector('table')).toBeNull();
    });
});
