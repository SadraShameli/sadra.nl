import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    type Mock,
    vi,
} from 'vitest';

import type * as DataTableModule from '~/components/ui/data-table';

import LadderLabPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/LadderLabPanel';
import {
    initialLadderLabForm,
    ladderSearchInputsFor,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ladderLabRestore';
import {
    type LadderDisplayInstrument,
    type LadderResultSlot,
    LadderSlotEvent,
    ladderSlotFor,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ladderResultSlot';
import {
    type LadderProgress,
    LadderRunPhase,
    type LadderSearchInputs,
    type LadderSearchState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ladderSearchTypes';
import {
    ApexVariant,
    type DayPolicy,
    DayStopRuleKind,
    FirmId,
    InstrumentSymbol,
    type LadderScore,
    type Plan,
    PolicySizing,
    RungSizing,
    type SimInputs,
} from '~/lib/prop-calculator';
import { findFirm } from '~/lib/prop-calculator/firms';

import { TOOLS_TEXT } from '../../../stubs/toolsText';
import { infoText } from './infoPopover';
import { labelledSelect, selectedText } from './labelledControl';

interface PanelHarness {
    ladderSlot: LadderResultSlot | null;
    run: Mock<(inputs: LadderSearchInputs) => void>;
    runInputs: LadderSearchInputs | null;
    search: LadderSearchState | null;
    setRungSizing: Mock<(rungSizing: RungSizing) => void>;
    tableColumns: unknown[];
    writeLadderSlot: Mock<
        (event: LadderSlotEvent, slot: LadderResultSlot | null) => void
    >;
}

const harness = vi.hoisted((): PanelHarness => ({
    ladderSlot: null,
    run: vi.fn(),
    runInputs: null,
    search: null,
    setRungSizing: vi.fn(),
    tableColumns: [],
    writeLadderSlot: vi.fn(),
}));

vi.mock('~/components/ui/data-table', async (importOriginal) => {
    const actual = await importOriginal<typeof DataTableModule>();
    return {
        ...actual,
        DataTable: (properties: Parameters<typeof actual.DataTable>[0]) => {
            harness.tableColumns.push(properties.columns);
            return actual.DataTable(properties);
        },
    };
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({
        useCalculatorActions: () => ({
            setRungSizing: harness.setRungSizing,
            writeLadderSlot: harness.writeLadderSlot,
        }),
        useLabSlots: () => ({ ladderSlot: harness.ladderSlot }),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useLadderSearch',
    () => ({
        useLadderSearch: () => ({
            cancel: vi.fn(),
            run: harness.run,
            runInputs: harness.runInputs,
            state: harness.search,
        }),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/charts/LadderFrontierChartView',
    () => ({ default: () => null }),
);

function apexPlan(): Plan {
    const plan = findFirm(FirmId.Apex)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.Apex,
        variant: ApexVariant.Eod,
    });
    if (!plan) throw new Error('Apex EOD 50K plan not found');
    return plan;
}

function baseInputsWith(rungSizing: RungSizing): SimInputs {
    return {
        commissionPerRoundTrip: 4,
        copyAccounts: 1,
        fundedHorizonDays: 60,
        instrument: InstrumentSymbol.NQ,
        maxEvalDays: 60,
        plan: apexPlan(),
        riskPerTrade: 250,
        rrRatio: 2,
        rungSizing,
        seed: 42,
        stopPoints: 10,
        tradesPerDay: 2,
        trials: 2000,
        winrate: 0.4,
    };
}

function progress(completed: number): LadderProgress {
    return { completed, elapsedMs: completed * 10, etaMs: 100, total: 40 };
}

function searchInputsFor(
    baseInputs: SimInputs,
    rungSizing: RungSizing,
): LadderSearchInputs {
    return ladderSearchInputsFor(baseInputs, {
        ...initialLadderLabForm(
            null,
            baseInputs.plan.drawdown.amount,
            rungSizing,
        ),
        rungSizing,
    });
}

const score: LadderScore = {
    costPerFunded: 900,
    costPerFundedStandardError: 20,
    expectedDaysToFunded: 12,
    expectedDaysToFundedStandardError: 0.5,
    ladder: [200, 300, 400],
    meanDaysOnFail: 5,
    meanDaysOnPass: 9,
    passRate: 0.4,
    passRateStandardError: 0.01,
    trials: 2000,
};

function succeeded(): LadderSearchState {
    return {
        phase: LadderRunPhase.Succeeded,
        progress: progress(40),
        result: {
            byCost: [score],
            byPassRate: [score],
            bySpeed: [score],
            droppedAliasCount: 0,
            frontier: [score],
            gridSize: 40,
            laddersScored: 40,
            unscorableCount: 0,
        },
    };
}

function useButton(scope: ParentNode, name: string): HTMLButtonElement {
    const button = [...scope.querySelectorAll('button')].find(
        (candidate) => candidate.getAttribute('aria-label') === name,
    );
    if (button === undefined) throw new Error(`no button ${name}`);
    return button;
}

function writes(event: LadderSlotEvent): (LadderResultSlot | null)[] {
    return harness.writeLadderSlot.mock.calls
        .filter(([written]) => written === event)
        .map(([, slot]) => slot);
}

describe('LadderLabPanel', () => {
    let container: HTMLDivElement;
    let root: Root;
    let isMounted: boolean;
    const onApply = vi.fn<(policy: DayPolicy | null) => void>();

    function render(baseInputs: SimInputs, activePolicy: DayPolicy | null) {
        act(() => {
            root.render(
                <LadderLabPanel
                    activePolicy={activePolicy}
                    baseInputs={baseInputs}
                    onApply={onApply}
                />,
            );
        });
        isMounted = true;
    }

    function typeField(name: string, text: string) {
        const input = container.querySelector(`#ladder-lab-${name}`);
        act(() => {
            Reflect.set(HTMLInputElement.prototype, 'value', text, input);
            input?.dispatchEvent(new Event('input', { bubbles: true }));
        });
    }

    function fieldError(name: string): null | string {
        return (
            container.querySelector(`#ladder-lab-${name}-error`)?.textContent ??
            null
        );
    }

    function calculate() {
        act(() => {
            [...container.querySelectorAll('button')]
                .find((button) => button.textContent === 'Calculate ladders')
                ?.click();
        });
    }

    function unmount() {
        act(() => {
            root.unmount();
        });
        isMounted = false;
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.run.mockClear();
        harness.ladderSlot = null;
        harness.runInputs = null;
        harness.search = { phase: LadderRunPhase.Idle };
        harness.setRungSizing.mockClear();
        harness.writeLadderSlot.mockClear();
        onApply.mockClear();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        isMounted = false;
    });

    afterEach(() => {
        if (isMounted) unmount();
        container.remove();
    });

    it('writes no slot while a run only reports progress', () => {
        const baseInputs = baseInputsWith(RungSizing.CapToCushion);
        render(baseInputs, null);
        harness.runInputs = searchInputsFor(
            baseInputs,
            RungSizing.CapToCushion,
        );
        for (const completed of [0, 20, 39]) {
            harness.search = {
                phase: LadderRunPhase.Running,
                progress: progress(completed),
            };
            render(baseInputs, null);
        }
        expect(harness.writeLadderSlot).not.toHaveBeenCalled();
    });

    it('writes one Completed slot with the run inputs when the run succeeds', () => {
        const baseInputs = baseInputsWith(RungSizing.CapToCushion);
        const runInputs = searchInputsFor(baseInputs, RungSizing.CapToCushion);
        harness.runInputs = runInputs;
        harness.search = {
            phase: LadderRunPhase.Running,
            progress: progress(10),
        };
        render(baseInputs, null);
        const done = succeeded();
        harness.search = done;
        render(baseInputs, null);
        render(baseInputs, null);
        render(baseInputs, {
            ladder: score.ladder,
            maxLossesPerDay: null,
            sizing: PolicySizing.ContractCapped,
            stopRule: { kind: DayStopRuleKind.None },
        });

        expect(harness.writeLadderSlot).toHaveBeenCalledTimes(1);
        expect(writes(LadderSlotEvent.Completed)).toEqual([
            {
                cancelledByNavigation: false,
                displayInstrument: InstrumentSymbol.NQ,
                inputs: runInputs,
                result: done,
            },
        ]);
    });

    it('writes a slot cancelled by navigation when it unmounts mid-run', () => {
        const baseInputs = baseInputsWith(RungSizing.CapToCushion);
        const runInputs = searchInputsFor(baseInputs, RungSizing.CapToCushion);
        harness.runInputs = runInputs;
        harness.search = {
            phase: LadderRunPhase.Running,
            progress: progress(17),
        };
        render(baseInputs, null);
        unmount();

        expect(harness.writeLadderSlot).toHaveBeenCalledTimes(1);
        expect(writes(LadderSlotEvent.Unmounted)).toEqual([
            {
                cancelledByNavigation: true,
                displayInstrument: InstrumentSymbol.NQ,
                inputs: runInputs,
                result: {
                    phase: LadderRunPhase.Cancelled,
                    progress: progress(17),
                },
            },
        ]);
    });

    it.each([RungSizing.SkipIfUnaffordable, RungSizing.CapToCushion])(
        'seeds the unaffordable rung choice from the calculator inputs (%s)',
        (rungSizing) => {
            render(baseInputsWith(rungSizing), null);
            const select = labelledSelect(
                container,
                TOOLS_TEXT.t('ladderLab.field.rungSizing'),
            );
            expect(selectedText(select)).toBe(
                TOOLS_TEXT.t(`rungSizing.label.${rungSizing}`),
            );
        },
    );

    it('applies both the ladder and the rung sizing it was scored with', () => {
        const baseInputs = baseInputsWith(RungSizing.CapToCushion);
        const scoredInputs = searchInputsFor(
            baseInputs,
            RungSizing.SkipIfUnaffordable,
        );
        harness.ladderSlot = ladderSlotFor(
            LadderSlotEvent.Completed,
            succeeded(),
            scoredInputs,
            InstrumentSymbol.NQ,
        );
        render(baseInputs, null);

        const use = useButton(container, 'Use this ladder: 200 / 300 / 400');
        expect(use.disabled).toBe(false);
        act(() => {
            use.click();
        });

        expect(onApply).toHaveBeenCalledExactlyOnceWith({
            ladder: [200, 300, 400],
            maxLossesPerDay: null,
            sizing: PolicySizing.ContractCapped,
            stopRule: scoredInputs.stopRule,
        });
        expect(harness.setRungSizing).toHaveBeenCalledExactlyOnceWith(
            RungSizing.SkipIfUnaffordable,
        );
    });

    it.each<[string, RungSizing, string]>([
        [
            'Clear when the calculator runs it under its scored rung sizing',
            RungSizing.SkipIfUnaffordable,
            'Stop using',
        ],
        [
            'Apply again when the calculator rung sizing changed after Apply',
            RungSizing.CapToCushion,
            'Use this ladder',
        ],
    ])('offers %s on the applied row', (_name, calculatorRungSizing, label) => {
        const scoredInputs = searchInputsFor(
            baseInputsWith(calculatorRungSizing),
            RungSizing.SkipIfUnaffordable,
        );
        harness.ladderSlot = ladderSlotFor(
            LadderSlotEvent.Completed,
            succeeded(),
            scoredInputs,
            InstrumentSymbol.NQ,
        );
        render(baseInputsWith(calculatorRungSizing), {
            ladder: score.ladder,
            maxLossesPerDay: null,
            sizing: PolicySizing.ContractCapped,
            stopRule: scoredInputs.stopRule,
        });

        expect(
            useButton(container, `${label}: 200 / 300 / 400`).textContent,
        ).toBe(label);
    });

    it('says at the field that the choice also counts for funded trades', () => {
        render(baseInputsWith(RungSizing.CapToCushion), null);
        expect(infoText(container, 'If a risk is too large')).toContain(
            'Your choice for a risk that is too large then also counts for funded trades.',
        );
    });

    it('gives all eight fields one row grid, in one column on the phone', () => {
        render(baseInputsWith(RungSizing.CapToCushion), null);
        const row = container.querySelector('[data-slot="field-row"]');
        expect(
            row?.querySelectorAll(':scope > [data-slot="field"]'),
        ).toHaveLength(8);
        expect(row?.classList.contains('grid-cols-1')).toBe(true);
        expect(row?.classList.contains('md:grid-cols-2')).toBe(true);
        expect(row?.classList.contains('xl:grid-cols-4')).toBe(true);
    });

    it('marks every wrong field with its own message and does not start', () => {
        render(baseInputsWith(RungSizing.CapToCushion), null);
        typeField('max', '50');
        typeField('step', '0');
        typeField('slots', '99');
        typeField('sims', '');
        expect(fieldError('max')).toBe('Enter $100 or more, the lowest risk.');
        expect(fieldError('step')).toBe('Enter a whole amount above $0.');
        expect(fieldError('slots')).toBe('Enter a whole number from 1 to 20.');
        expect(fieldError('sims')).toBe(
            'Enter a whole number from 1 to 100,000.',
        );
        calculate();
        expect(harness.run).not.toHaveBeenCalled();
        expect(document.activeElement?.id).toBe('ladder-lab-max');

        typeField('step', '100');
        typeField('slots', '4');
        typeField('sims', '100');
        expect(fieldError('max')).toBe('Enter $100 or more, the lowest risk.');
        typeField('max', '800');
        calculate();
        expect(harness.run).toHaveBeenCalledOnce();
    });

    it('refuses a grid that is too large at the number of trades', () => {
        render(baseInputsWith(RungSizing.CapToCushion), null);
        typeField('slots', '20');
        expect(fieldError('slots')).toBe(
            'That makes more than 1,000,000 ladders. Enter fewer trades.',
        );
    });
});

describe('LadderLabPanel objective and contracts at the stop (PT-63, F-V15, F-V23)', () => {
    let container: HTMLDivElement;
    let root: Root;
    let isMounted: boolean;
    const onApply = vi.fn<(policy: DayPolicy | null) => void>();

    const fast: LadderScore = {
        ...score,
        costPerFunded: 900,
        expectedDaysToFunded: 5,
        ladder: [200, 300, 400],
    };
    const cheap: LadderScore = {
        ...score,
        costPerFunded: 400,
        expectedDaysToFunded: 9,
        ladder: [150, 150],
    };

    function twoLadders(): LadderSearchState {
        return {
            phase: LadderRunPhase.Succeeded,
            progress: progress(40),
            result: {
                byCost: [cheap, fast],
                byPassRate: [cheap, fast],
                bySpeed: [fast, cheap],
                droppedAliasCount: 0,
                frontier: [fast, cheap],
                gridSize: 40,
                laddersScored: 40,
                unscorableCount: 0,
            },
        };
    }

    function renderScored(
        baseInputs: SimInputs,
        instrument: LadderDisplayInstrument,
    ) {
        harness.ladderSlot = ladderSlotFor(
            LadderSlotEvent.Completed,
            twoLadders(),
            searchInputsFor(baseInputs, RungSizing.CapToCushion),
            instrument,
        );
        act(() => {
            root.render(
                <LadderLabPanel
                    activePolicy={null}
                    baseInputs={baseInputs}
                    onApply={onApply}
                />,
            );
        });
        isMounted = true;
    }

    function rowFor(ladder: number[]): HTMLTableRowElement {
        const text = ladder.join(' / ');
        const found = [...container.querySelectorAll(':scope tbody tr')].find(
            (row) => row.textContent.includes(text),
        );
        if (!found) throw new Error(`no row for ${text}`);
        return found as HTMLTableRowElement;
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.run.mockClear();
        harness.runInputs = null;
        harness.search = { phase: LadderRunPhase.Idle };
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        isMounted = false;
    });

    afterEach(() => {
        if (isMounted) {
            act(() => {
                root.unmount();
            });
        }
        harness.ladderSlot = null;
        container.remove();
    });

    it('shows whole contracts and the placed risk per rung at the entered stop, display only', () => {
        renderScored(
            baseInputsWith(RungSizing.CapToCushion),
            InstrumentSymbol.NQ,
        );
        const headers = [...container.querySelectorAll('th')].map(
            (header) => header.textContent,
        );
        expect(headers).toContain('Contracts');
        expect(rowFor([200, 300, 400]).textContent).toContain(
            '1 / 1 / 2 contracts',
        );
        expect(rowFor([200, 300, 400]).textContent).toContain(
            '$200 / $200 / $400',
        );
        expect(rowFor([150, 150]).textContent).toContain('0 / 0 contracts');
    });

    it('leaves the contracts column out without an entered stop', () => {
        renderScored(
            {
                ...baseInputsWith(RungSizing.CapToCushion),
                stopPoints: undefined,
            },
            InstrumentSymbol.NQ,
        );
        const headers = [...container.querySelectorAll('th')].map(
            (header) => header.textContent,
        );
        expect(headers).not.toContain('Contracts');
    });

    it('leaves the contracts column out without an instrument', () => {
        renderScored(baseInputsWith(RungSizing.CapToCushion), '');
        const headers = [...container.querySelectorAll('th')].map(
            (header) => header.textContent,
        );
        expect(headers).not.toContain('Contracts');
    });

    it('labels the fastest and the cheapest ladder', () => {
        renderScored(
            baseInputsWith(RungSizing.CapToCushion),
            InstrumentSymbol.NQ,
        );
        expect(rowFor([200, 300, 400]).textContent).toContain('Fastest');
        expect(rowFor([200, 300, 400]).textContent).not.toContain('Cheapest');
        expect(rowFor([150, 150]).textContent).toContain('Cheapest');
        expect(rowFor([150, 150]).textContent).not.toContain('Fastest');
    });

    it('leaves out the ranking choice, which changes nothing here', () => {
        renderScored(
            baseInputsWith(RungSizing.CapToCushion),
            InstrumentSymbol.NQ,
        );
        expect(
            container.querySelector('.app-prop-calculator__objective-chip'),
        ).toBeNull();
        expect(container.textContent).not.toContain('Survive first');
    });

    it('puts ladders with one result in one row and applies the first', () => {
        const same = { ...fast, ladder: [200, 300, 500] };
        harness.ladderSlot = ladderSlotFor(
            LadderSlotEvent.Completed,
            {
                phase: LadderRunPhase.Succeeded,
                progress: progress(40),
                result: {
                    byCost: [same, fast],
                    byPassRate: [same, fast],
                    bySpeed: [same, fast],
                    droppedAliasCount: 0,
                    frontier: [fast],
                    gridSize: 40,
                    laddersScored: 40,
                    unscorableCount: 0,
                },
            },
            searchInputsFor(
                baseInputsWith(RungSizing.CapToCushion),
                RungSizing.CapToCushion,
            ),
            InstrumentSymbol.NQ,
        );
        act(() => {
            root.render(
                <LadderLabPanel
                    activePolicy={null}
                    baseInputs={baseInputsWith(RungSizing.CapToCushion)}
                    onApply={onApply}
                />,
            );
        });
        isMounted = true;
        expect(container.querySelectorAll(':scope tbody tr')).toHaveLength(1);
        expect(rowFor([200, 300, 400]).textContent).toContain(
            '1 other, same result',
        );
    });

    it('shows cost per funded and days to funded on every row ', () => {
        renderScored(
            baseInputsWith(RungSizing.CapToCushion),
            InstrumentSymbol.NQ,
        );
        expect(rowFor([200, 300, 400]).textContent).toContain('$900');
        expect(rowFor([200, 300, 400]).textContent).toContain('5 ± 0.5');
        expect(rowFor([150, 150]).textContent).toContain('$400');
    });

    it('keeps the table columns stable across a re-render with the same inputs', () => {
        const baseInputs = baseInputsWith(RungSizing.CapToCushion);
        harness.tableColumns.length = 0;
        renderScored(baseInputs, InstrumentSymbol.NQ);
        const afterFirst = harness.tableColumns.length;
        expect(afterFirst).toBeGreaterThan(0);
        act(() => {
            root.render(
                <LadderLabPanel
                    activePolicy={null}
                    baseInputs={baseInputs}
                    onApply={onApply}
                />,
            );
        });
        expect(harness.tableColumns.length).toBeGreaterThan(afterFirst);
        expect(harness.tableColumns.at(-1)).toBe(
            harness.tableColumns.at(afterFirst - 1),
        );
    });
});
