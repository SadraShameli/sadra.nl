import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    expectTypeOf,
    it,
    vi,
} from 'vitest';

import {
    type ComputationId,
    type ComputationResultMap,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ComputationId';
import { LabScenarioDialog } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/LabScenarioDialog';
import StrategyLabPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/StrategyLabPanel';
import {
    LabLinkStatus,
    type LabScenario,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';
import { type LabResult } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useLabSimulation';
import { Dialog } from '~/components/ui/dialog';
import {
    CorrelationMode,
    DayStopRuleKind,
    FirmId,
    type Fraction0to1,
    InstrumentSymbol,
    MffuVariant,
    type Plan,
} from '~/lib/prop-calculator';
import {
    EconomicsDisclosure,
    EconomicsReason,
    economicsReasonText,
} from '~/lib/prop-calculator/economics';
import { findFirm, LiveApplicabilityNote } from '~/lib/prop-calculator/firms';
import {
    LiveTransferContinuationKind,
    liveTransferContinuationText,
} from '~/lib/prop-calculator/simulator';

import { ENGINE_TEXT } from '../../../stubs/engineText';
import { namedCalculatorState } from '../../../stubs/namedCalculatorState';
import { TOOLS_TEXT } from '../../../stubs/toolsText';
import {
    dialogField,
    isDialogOpen,
    submitDialog,
    typeInto,
} from '../../components/formDialog';
import {
    chooseRowAction,
    confirmRowAction,
    isRowActionDisabled,
    openRowActions,
    rowActionItem,
    rowActionLabels,
} from '../../components/rowActionsMenu';
import { expectDialogFieldGridsOneColumnBelowMd } from './dialogFieldGrids';
import { InlineToolsWorker } from './labWorkerFixtures';
import {
    MISSING_REASON_IN_TABLE_SELECTOR,
    missingValueText,
} from './missingValue';
import { clickColumnHeader } from './tableSorting';

vi.mock('next/dynamic', () => ({ default: () => renderNothing }));

vi.mock('next/navigation', () => ({
    usePathname: () => '/',
    useRouter: () => ({ replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

const UNREPRESENTABLE_RR = 1.333;
const UNSOLVABLE_RISK_PER_TRADE = 0.0001;

const baseScenario: LabScenario = {
    accounts: 1,
    correlation: CorrelationMode.Copy,
    dayStop: { kind: DayStopRuleKind.None },
    groups: 1,
    id: 'one-to-two',
    instrument: null,
    label: 'One to two',
    riskPerTrade: 250,
    rrRatio: 2,
    stopPoints: null,
    tradesPerDay: 1,
    winrate: 0.4,
};

const scenarios: LabScenario[] = [
    {
        ...baseScenario,
        id: 'unrepresentable',
        label: 'Unrepresentable',
        rrRatio: UNREPRESENTABLE_RR,
    },
    baseScenario,
    { ...baseScenario, id: 'one-to-one', label: 'One to one', rrRatio: 1 },
];

function flush() {
    for (let round = 0; round < 4; round++) {
        act(() => {
            vi.runOnlyPendingTimers();
        });
    }
}

function LabHarness({
    fundedHorizonDays = 5,
    initial,
    liveTransferHazard,
    plan = namedCalculatorState().plan,
}: {
    fundedHorizonDays?: number;
    initial: LabScenario[];
    liveTransferHazard?: number;
    plan?: Plan;
}) {
    const [current, setCurrent] = useState(initial);
    return (
        <StrategyLabPanel
            activationDiscountPercent={0}
            commissionPerRoundTrip={0}
            evalDiscountPercent={0}
            fundedHorizonDays={fundedHorizonDays}
            labLink={{ status: LabLinkStatus.Absent }}
            linkActivationDiscount={false}
            liveTransferHazard={liveTransferHazard}
            maxEvalDays={10}
            minRetainedCushion={undefined}
            monthlySubscriptionDiscountPercent={0}
            onAdd={vi.fn()}
            onRemove={vi.fn()}
            onReset={vi.fn()}
            onUpdate={(id, patch) => {
                setCurrent((previous) =>
                    previous.map((scenario) =>
                        scenario.id === id
                            ? { ...scenario, ...patch }
                            : scenario,
                    ),
                );
            }}
            payoutRequestSize={undefined}
            plan={plan}
            resetDiscountPercent={0}
            rungSizing={undefined}
            scenarios={current}
            seed={1}
        />
    );
}

function rapidEodPlan(): Plan {
    const plan = findFirm(FirmId.Mffu)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.Mffu,
        variant: MffuVariant.RapidEod,
    });
    if (!plan) throw new Error('MFF Rapid EOD 50K plan not found');
    return plan;
}

function renderNothing(): null {
    return null;
}

function rowLabel(row: HTMLTableRowElement): string {
    return (
        row.querySelector(
            ':scope > th[scope="row"] [data-slot="scenario-name"]',
        )?.textContent ?? ''
    );
}

function showColumns(container: HTMLElement, names: readonly string[]) {
    const trigger = [...container.querySelectorAll('button')].find(
        (button) => button.textContent === 'Columns',
    );
    act(() => {
        trigger?.focus();
        trigger?.dispatchEvent(
            new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
        );
    });
    for (const name of names) {
        const item = [
            ...document.querySelectorAll<HTMLElement>(
                '[role="menuitemcheckbox"]',
            ),
        ].find((candidate) => candidate.textContent === name);
        if (item === undefined) throw new Error(`no ${name} column to show`);
        act(() => {
            item.click();
        });
    }
}

describe('StrategyLabPanel theoretical pass probability (PT-53b)', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(initial: LabScenario[], extraColumns: string[] = []) {
        act(() => {
            root.render(<LabHarness initial={initial} />);
        });
        flush();
        showColumns(container, ['Chance in theory', ...extraColumns]);
    }

    function columnIndex(header: string): number {
        const headers = [...container.querySelectorAll(':scope thead th')].map(
            (node) => node.textContent.trim(),
        );
        const index = headers.indexOf(header);
        if (index === -1) throw new Error(`no ${header} column`);
        return index;
    }

    function bodyRows(): HTMLTableRowElement[] {
        return [
            ...container.querySelectorAll<HTMLTableRowElement>(
                ':scope tbody tr',
            ),
        ];
    }

    function cellAt(
        label: string,
        header: string,
    ): HTMLTableCellElement | undefined {
        return bodyRows().find((row) => rowLabel(row) === label)?.cells[
            columnIndex(header)
        ];
    }

    function theoReasonOf(label: string): null | string {
        const reason = bodyRows()
            .find((row) => rowLabel(row) === label)
            ?.cells[columnIndex('Chance in theory')]?.querySelector(
                MISSING_REASON_IN_TABLE_SELECTOR,
            );
        return reason?.textContent ?? null;
    }

    function theoByLabel(): Record<string, string> {
        const theo = columnIndex('Chance in theory');
        return Object.fromEntries(
            bodyRows().map((row) => [
                rowLabel(row),
                row.cells[theo]?.textContent.trim() ?? '',
            ]),
        );
    }

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('Worker', InlineToolsWorker);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.clearAllTimers();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('keeps editing out of the scenario row and names every field of its edit dialog', () => {
        render(scenarios);
        const row = bodyRows().find(
            (candidate) => rowLabel(candidate) === 'One to two',
        );
        expect(
            row?.querySelectorAll('input, select, textarea, [role="combobox"]'),
        ).toHaveLength(0);
        openRowActions('One to two');
        expect(rowActionLabels()).toEqual(['Edit', 'Remove']);
        act(() => {
            rowActionItem('Edit').click();
        });
        const controls = [
            ...document.body.querySelectorAll<HTMLElement>(
                ':scope [role="dialog"] input, :scope [role="dialog"] [role="combobox"]',
            ),
        ];
        expect(controls.length).toBeGreaterThan(0);
        for (const control of controls) {
            const isLabelled =
                control.getAttribute('aria-label') !== null ||
                document.querySelector(`label[for="${CSS.escape(control.id)}"]`)
                    ?.textContent !== undefined;
            expect({ control: control.outerHTML, isLabelled }).toEqual({
                control: control.outerHTML,
                isLabelled: true,
            });
        }
        expect(dialogField('Scenario name').value).toBe('One to two');
    });

    it('keeps the field grid of its edit dialog one column below md', () => {
        render(scenarios);
        chooseRowAction('One to two', 'Edit');
        expectDialogFieldGridsOneColumnBelowMd();
    });

    it('asks before removing a scenario and keeps the last one', () => {
        const onRemove = vi.fn<(id: string) => void>();
        act(() => {
            root.render(
                <StrategyLabPanel
                    activationDiscountPercent={0}
                    commissionPerRoundTrip={0}
                    evalDiscountPercent={0}
                    fundedHorizonDays={5}
                    labLink={{ status: LabLinkStatus.Absent }}
                    linkActivationDiscount={false}
                    maxEvalDays={10}
                    minRetainedCushion={undefined}
                    monthlySubscriptionDiscountPercent={0}
                    onAdd={vi.fn()}
                    onRemove={onRemove}
                    onReset={vi.fn()}
                    onUpdate={vi.fn()}
                    payoutRequestSize={undefined}
                    plan={namedCalculatorState().plan}
                    resetDiscountPercent={0}
                    rungSizing={undefined}
                    scenarios={[baseScenario]}
                    seed={1}
                />,
            );
        });
        flush();
        openRowActions('One to two');
        expect(isRowActionDisabled('Remove')).toBe(true);
        act(() => {
            root.render(
                <StrategyLabPanel
                    activationDiscountPercent={0}
                    commissionPerRoundTrip={0}
                    evalDiscountPercent={0}
                    fundedHorizonDays={5}
                    labLink={{ status: LabLinkStatus.Absent }}
                    linkActivationDiscount={false}
                    maxEvalDays={10}
                    minRetainedCushion={undefined}
                    monthlySubscriptionDiscountPercent={0}
                    onAdd={vi.fn()}
                    onRemove={onRemove}
                    onReset={vi.fn()}
                    onUpdate={vi.fn()}
                    payoutRequestSize={undefined}
                    plan={namedCalculatorState().plan}
                    resetDiscountPercent={0}
                    rungSizing={undefined}
                    scenarios={scenarios}
                    seed={1}
                />,
            );
        });
        flush();
        chooseRowAction('One to two', 'Remove');
        expect(onRemove).not.toHaveBeenCalled();
        confirmRowAction('Remove');
        expect(onRemove).toHaveBeenCalledExactlyOnceWith(baseScenario.id);
    });

    it('adds a scenario from the add dialog, prefilled with a copy of the last one', async () => {
        const onAdd = vi.fn<(scenario: LabScenario) => void>();
        act(() => {
            root.render(
                <StrategyLabPanel
                    activationDiscountPercent={0}
                    commissionPerRoundTrip={0}
                    evalDiscountPercent={0}
                    fundedHorizonDays={5}
                    labLink={{ status: LabLinkStatus.Absent }}
                    linkActivationDiscount={false}
                    maxEvalDays={10}
                    minRetainedCushion={undefined}
                    monthlySubscriptionDiscountPercent={0}
                    onAdd={onAdd}
                    onRemove={vi.fn()}
                    onReset={vi.fn()}
                    onUpdate={vi.fn()}
                    payoutRequestSize={undefined}
                    plan={namedCalculatorState().plan}
                    resetDiscountPercent={0}
                    rungSizing={undefined}
                    scenarios={[baseScenario]}
                    seed={1}
                />,
            );
        });
        flush();
        const add = [...container.querySelectorAll('button')].find((node) =>
            node.textContent.includes('Add scenario'),
        );
        act(() => {
            add?.click();
        });
        expect(onAdd).not.toHaveBeenCalled();
        expect(dialogField('Scenario name').value).toBe('One to two (copy)');
        typeInto(dialogField('Reward to risk'), '3');
        await submitDialog('Add scenario', () =>
            vi.advanceTimersByTimeAsync(0),
        );
        expect(onAdd).toHaveBeenCalledOnce();
        const added = onAdd.mock.calls[0]?.[0];
        expect(added?.label).toBe('One to two (copy)');
        expect(added?.rrRatio).toBe(3);
        expect(added?.id).not.toBe(baseScenario.id);
        expect(isDialogOpen()).toBe(false);
    });

    it('refuses a scenario whose day stop number is out of range', async () => {
        const onSubmit = vi.fn<(scenario: LabScenario) => void>();
        act(() => {
            root.render(
                <Dialog open>
                    <LabScenarioDialog
                        initial={{
                            ...baseScenario,
                            dayStop: {
                                k: 2,
                                kind: DayStopRuleKind.AfterKLosses,
                            },
                        }}
                        onCancel={vi.fn()}
                        onSubmit={onSubmit}
                        submitLabel="Save"
                        title="Edit scenario"
                    />
                </Dialog>,
            );
        });
        typeInto(dialogField('Number of losses'), '99');
        await submitDialog('Save', () => vi.advanceTimersByTimeAsync(0));
        expect(onSubmit).not.toHaveBeenCalled();
        expect(document.body.textContent).toContain(
            'Enter a whole number from 1 to 20.',
        );
        typeInto(dialogField('Number of losses'), '3');
        await submitDialog('Save', () => vi.advanceTimersByTimeAsync(0));
        expect(onSubmit.mock.calls[0]?.[0].dayStop).toEqual({
            k: 3,
            kind: DayStopRuleKind.AfterKLosses,
        });
    });

    it('drops the stop and groups columns when no scenario has a stop or groups, instead of a column of n/a', () => {
        render(scenarios);
        const headers = [...container.querySelectorAll(':scope thead th')].map(
            (node) => node.textContent.trim(),
        );
        expect(headers).not.toContain('Stop (points)');
        expect(headers).not.toContain('Groups');
        expect(container.textContent).not.toContain('n/a');
    });

    it('shows the stop and groups columns once one scenario has them, with a missing value on the rows without', () => {
        render(
            [
                baseScenario,
                {
                    ...baseScenario,
                    correlation: CorrelationMode.Grouped,
                    groups: 2,
                    id: 'grouped',
                    instrument: InstrumentSymbol.NQ,
                    label: 'Grouped',
                    stopPoints: 10,
                },
            ],
            ['Stop (points)', 'Groups'],
        );
        expect(cellAt('Grouped', 'Stop (points)')?.textContent.trim()).toBe(
            '10',
        );
        expect(cellAt('Grouped', 'Groups')?.textContent.trim()).toBe('2');
        expect(cellAt('One to two', 'Stop (points)')?.textContent).toContain(
            missingValueText(),
        );
        expect(cellAt('One to two', 'Groups')?.textContent).toContain(
            missingValueText(),
        );
        expect(container.textContent).not.toContain('n/a');
    });

    it('shows the not-applicable marker, never NaN%, for a reward:risk the walk cannot represent', () => {
        render(scenarios);
        const theo = theoByLabel();
        expect(theo.Unrepresentable).toContain(missingValueText());
        expect(container.textContent).not.toContain('n/a');
        expect(container.textContent).not.toContain('NaN');
        expect(theo['One to two']).toMatch(/^\d+(\.\d)?%$/);
        expect(theo['One to one']).toMatch(/^\d+(\.\d)?%$/);
    });

    it('sorts a missing theoretical pass probability after every value in both directions', () => {
        render(scenarios);
        const header = [
            ...container.querySelectorAll(':scope thead th button'),
        ].find((node) => node.textContent.trim() === 'Chance in theory');
        if (!(header instanceof HTMLButtonElement)) {
            throw new TypeError('no sortable Theo header');
        }
        act(() => {
            header.click();
        });
        expect(bodyRows().map(rowLabel)).toEqual([
            'One to one',
            'One to two',
            'Unrepresentable',
        ]);
        act(() => {
            header.click();
        });
        expect(bodyRows().map(rowLabel)).toEqual([
            'One to two',
            'One to one',
            'Unrepresentable',
        ]);
    });

    it('sorts the scenarios by the dollars at risk', () => {
        render(
            [
                {
                    ...baseScenario,
                    id: 'large',
                    label: 'Large',
                    riskPerTrade: 1000,
                },
                {
                    ...baseScenario,
                    id: 'small',
                    label: 'Small',
                    riskPerTrade: 200,
                },
            ],
            ['Risk per trade'],
        );
        clickColumnHeader(container, 'Risk per trade');
        expect(bodyRows().map(rowLabel)).toEqual(['Small', 'Large']);
    });

    it('explains why the theoretical pass probability is not applicable behind a focusable button', () => {
        render(scenarios);
        expect(theoReasonOf('Unrepresentable')).toMatch(/one decimal/);
        expect(theoReasonOf('One to two')).toBeNull();
    });

    it('names the reason from the economics library for each missing value', () => {
        render([
            ...scenarios,
            {
                ...baseScenario,
                id: 'tiny-risk',
                label: 'Tiny risk',
                riskPerTrade: UNSOLVABLE_RISK_PER_TRADE,
                rrRatio: 1,
            },
        ]);
        const theo = columnIndex('Chance in theory');
        const cellOf = (label: string) =>
            bodyRows().find((row) => rowLabel(row) === label)?.cells[theo];
        expect(cellOf('Tiny risk')?.textContent.trim()).toContain(
            missingValueText(),
        );
        expect(theoReasonOf('Unrepresentable')).toContain(
            economicsReasonText(ENGINE_TEXT, EconomicsReason.UnsupportedRatio),
        );
        expect(theoReasonOf('Tiny risk')).toContain(
            economicsReasonText(ENGINE_TEXT, EconomicsReason.WalkGridTooLarge),
        );
        expect(theoReasonOf('One to one')).toBeNull();
        expect(container.textContent).not.toContain('NaN');
    });

    it.each([0, -50])(
        'names invalid input for a risk per trade of %d from a shared URL instead of a confident pass',
        (riskPerTrade) => {
            render([
                {
                    ...baseScenario,
                    id: 'bad-risk',
                    label: 'Bad risk',
                    riskPerTrade,
                },
            ]);
            expect(theoByLabel()['Bad risk']).toContain(missingValueText());
            expect(theoReasonOf('Bad risk')).toContain(
                economicsReasonText(ENGINE_TEXT, EconomicsReason.InvalidInput),
            );
        },
    );

    it('describes Theo as the exact pass probability of a random walk with a fixed drawdown floor and the library disclosure', () => {
        render([baseScenario]);
        const about = document.querySelector(
            'button[aria-label="About Scenarios"]',
        );
        if (!(about instanceof HTMLButtonElement)) {
            throw new TypeError('no strategy lab help button');
        }
        act(() => {
            about.click();
        });
        const help = document.body.textContent;
        expect(help).toContain(
            '“Chance in theory” (under Columns) is a quick estimate that leaves out the ladder, the daily limits and the consistency rule, and takes a fixed drawdown limit; trust the simulation more.',
        );
        expect(help).toContain(
            '“Chance in theory” (under Columns) is a quick estimate that leaves out the ladder, the daily limits and the consistency rule, and takes a fixed drawdown limit; trust the simulation more.',
        );
        expect(help).toContain(
            'quick estimate that leaves out the ladder, the daily limits and the consistency rule, and takes a fixed drawdown limit; trust the simulation more',
        );
        expect(help).toContain(
            ENGINE_TEXT.t(
                `economics.disclosure.${EconomicsDisclosure.RandomWalkApproximation}`,
            ),
        );
        expect(help).toContain(
            'quick estimate that leaves out the ladder, the daily limits and the consistency rule, and takes a fixed drawdown limit; trust the simulation more',
        );
        expect(help).toContain(
            'quick estimate that leaves out the ladder, the daily limits and the consistency rule, and takes a fixed drawdown limit; trust the simulation more',
        );
        expect(help).not.toContain('banded');
        expect(help).not.toContain('tooltip');
        expect(help).not.toContain('closed-form');
        expect(help).not.toMatch(/gambler/i);
    });

    it('caches the lab result type, with the reason, under the StrategyLab computation', () => {
        expectTypeOf<
            ComputationResultMap[ComputationId.StrategyLab]
        >().toEqualTypeOf<Map<string, LabResult>>();
        expectTypeOf<LabResult['theoreticalPassProb']>().toEqualTypeOf<
            Fraction0to1 | undefined
        >();
        expectTypeOf<LabResult['theoreticalPassReason']>().toEqualTypeOf<
            EconomicsReason | undefined
        >();
    });

    it('shows the not-applicable marker after an RR of 1.333 is saved in the edit dialog', async () => {
        render([baseScenario], ['Reward to risk']);
        expect(theoByLabel()['One to two']).toMatch(/^\d+(\.\d)?%$/);
        chooseRowAction('One to two', 'Edit');
        const rr = dialogField('Reward to risk');
        typeInto(rr, String(UNREPRESENTABLE_RR));
        expect(rr.value).toBe(String(UNREPRESENTABLE_RR));
        await submitDialog('Save', () => vi.advanceTimersByTimeAsync(0));
        flush();
        expect(
            bodyRows()[0]?.cells[
                columnIndex('Reward to risk')
            ]?.textContent.trim(),
        ).toBe('1.33:1');
        expect(theoByLabel()['One to two']).toContain(missingValueText());
        expect(container.textContent).not.toContain('NaN');
    });
});

describe('StrategyLabPanel lifetime cap pooling gap (PT-12h, F-110 REV-5)', () => {
    const mffPro = findFirm(FirmId.Mffu)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.Mffu,
        variant: MffuVariant.Pro,
    });
    if (mffPro === undefined) throw new Error('MFF Pro plan not found');

    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('Worker', InlineToolsWorker);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.clearAllTimers();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('discloses the per-user cap is pooled across accounts on a multi-account MFF Pro scenario', () => {
        act(() => {
            root.render(
                <LabHarness
                    initial={[{ ...baseScenario, accounts: 2 }]}
                    plan={mffPro}
                />,
            );
        });
        flush();
        expect(container.textContent).toContain(
            '$50K · Pro pays out at most $100,000 to you in total, over all your accounts.',
        );
    });

    it('says nothing on a single-account MFF Pro scenario', () => {
        act(() => {
            root.render(
                <LabHarness
                    initial={[{ ...baseScenario, accounts: 1 }]}
                    plan={mffPro}
                />,
            );
        });
        flush();
        expect(container.textContent).not.toContain(
            'to you in total, over all your accounts.',
        );
    });
});

describe('StrategyLabPanel outcomes first', () => {
    let container: HTMLDivElement;
    let root: Root;

    const copied: LabScenario = {
        ...baseScenario,
        accounts: 4,
        id: 'copied',
        label: 'Copied four',
        winrate: 0.6,
    };
    const separate: LabScenario = {
        ...copied,
        correlation: CorrelationMode.Independent,
        id: 'separate',
        label: 'Separate four',
    };

    function headers(): string[] {
        return [...container.querySelectorAll(':scope thead th')]
            .map((node) => node.textContent.trim())
            .filter((text) => text !== '' && text !== 'Actions');
    }

    function render(initial: LabScenario[]) {
        act(() => {
            root.render(<LabHarness initial={initial} />);
        });
        flush();
    }

    function halfStayFunded(label: string): string {
        const row = [
            ...container.querySelectorAll<HTMLTableRowElement>(
                ':scope tbody tr',
            ),
        ].find((candidate) => rowLabel(candidate) === label);
        const index = [...container.querySelectorAll(':scope thead th')]
            .map((node) => node.textContent.trim())
            .indexOf('At least half stay funded');
        if (index === -1) throw new Error('no column for half');
        return row?.cells[index]?.textContent.trim() ?? '';
    }

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('Worker', InlineToolsWorker);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.clearAllTimers();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('starts with the money and the chances, and keeps the settings under the name', () => {
        render([copied, separate]);
        expect(headers()).toEqual([
            'Scenario',
            'Expected per month',
            'Chance to pass the eval',
            'Chance to stay funded',
            'At least half stay funded',
            'Accounts that pass the eval',
            TOOLS_TEXT.t('lab.column.anyLost'),
        ]);
        expect(
            container
                .querySelector('tbody')
                ?.textContent.replaceAll('\u{A0}', ' '),
        ).toContain(
            '$250 risk · 60% · 2:1 · 1 trade a day · 4 accounts · Copied · No day stop',
        );
    });

    it('shows the chance of copied accounts once', () => {
        render([copied, separate]);
        expect(halfStayFunded('Copied four')).toContain(missingValueText());
        expect(halfStayFunded('Separate four')).toMatch(/%$/u);
    });

    it('leaves out the columns for groups of accounts when every scenario has one outcome', () => {
        render([copied]);
        expect(headers()).not.toContain('At least half stay funded');
    });

    it('draws no chart per scenario', () => {
        render([copied, separate]);
        expect(container.querySelectorAll('.app-tool__panel')).toHaveLength(1);
    });
});

describe('StrategyLabPanel scenario waiting for its run', () => {
    let container: HTMLDivElement;
    let root: Root;

    const added: LabScenario = {
        ...baseScenario,
        id: 'added',
        label: 'Added',
        rrRatio: 3,
    };

    const refusedScenario: LabScenario = {
        ...baseScenario,
        id: 'refused',
        instrument: InstrumentSymbol.NQ,
        label: 'Refused NQ',
        riskPerTrade: 150,
        stopPoints: 10,
    };

    function render(list: LabScenario[]) {
        act(() => {
            root.render(
                <StrategyLabPanel
                    activationDiscountPercent={0}
                    commissionPerRoundTrip={0}
                    evalDiscountPercent={0}
                    fundedHorizonDays={5}
                    labLink={{ status: LabLinkStatus.Absent }}
                    linkActivationDiscount={false}
                    maxEvalDays={10}
                    minRetainedCushion={undefined}
                    monthlySubscriptionDiscountPercent={0}
                    onAdd={vi.fn()}
                    onRemove={vi.fn()}
                    onReset={vi.fn()}
                    onUpdate={vi.fn()}
                    payoutRequestSize={undefined}
                    plan={namedCalculatorState().plan}
                    resetDiscountPercent={0}
                    rungSizing={undefined}
                    scenarios={list}
                    seed={1}
                />,
            );
        });
    }

    function passCell(label: string): HTMLTableCellElement | undefined {
        const headers = [...container.querySelectorAll(':scope thead th')].map(
            (node) => node.textContent.trim(),
        );
        return [
            ...container.querySelectorAll<HTMLTableRowElement>(
                ':scope tbody tr',
            ),
        ].find((row) => rowLabel(row) === label)?.cells[
            headers.indexOf('Chance to pass the eval')
        ];
    }

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('Worker', InlineToolsWorker);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.clearAllTimers();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('shows a just-added scenario as loading, not as not simulated, before its debounced run starts', () => {
        render([baseScenario]);
        flush();
        render([baseScenario, added]);
        expect(
            passCell('Added')?.querySelector('[data-slot="skeleton"]'),
        ).not.toBeNull();
        expect(
            passCell('Added')?.querySelector(MISSING_REASON_IN_TABLE_SELECTOR),
        ).toBeNull();
        flush();
        expect(passCell('Added')?.textContent.trim()).toMatch(/^\d+(\.\d)?%$/);
    });

    it('keeps a refused scenario not simulated, with its reason, before and after the run', () => {
        render([baseScenario]);
        flush();
        render([baseScenario, refusedScenario]);
        expect(
            passCell('Refused NQ')?.querySelector(
                MISSING_REASON_IN_TABLE_SELECTOR,
            ),
        ).not.toBeNull();
        flush();
        expect(passCell('Refused NQ')?.textContent).toContain(
            missingValueText(),
        );
        expect(
            passCell('Refused NQ')?.querySelector('[data-slot="skeleton"]'),
        ).toBeNull();
    });

    it('names the reset action by its visible text, with no native title tooltip', () => {
        render([baseScenario]);
        const reset = [...container.querySelectorAll('button')].find(
            (button) => button.textContent.trim() === 'Reset',
        );
        expect(reset).toBeDefined();
        expect(reset?.hasAttribute('title')).toBe(false);
    });
});

function hazardText(): string {
    const about = document.body.querySelector<HTMLButtonElement>(
        ':scope button[aria-label="About Chance to go live"]',
    );
    if (about !== null) {
        act(() => {
            about.click();
        });
    }
    return document.body.textContent;
}

describe('StrategyLabPanel live-transfer hazard (PT-73, F-V26)', () => {
    let container: HTMLDivElement;
    let root: Root;

    const payingScenario: LabScenario = {
        ...baseScenario,
        accounts: 3,
        id: 'paying',
        label: 'Paying',
        winrate: 0.55,
    };

    function render(
        liveTransferHazard: number | undefined,
        scenario: LabScenario = payingScenario,
    ) {
        act(() => {
            root.render(
                <LabHarness
                    fundedHorizonDays={60}
                    initial={[scenario]}
                    liveTransferHazard={liveTransferHazard}
                    plan={rapidEodPlan()}
                />,
            );
        });
        flush();
    }

    function headers(): string[] {
        return [...container.querySelectorAll(':scope thead th')].map((node) =>
            node.textContent.trim(),
        );
    }

    function cell(header: string): string {
        const index = headers().indexOf(header);
        if (index === -1) throw new Error(`no ${header} column`);
        const row =
            container.querySelector<HTMLTableRowElement>(':scope tbody tr');
        return row?.cells[index]?.textContent.trim() ?? '';
    }

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('Worker', InlineToolsWorker);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.clearAllTimers();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('adds no column and no note while no hazard is set', () => {
        render(undefined);
        expect(headers()).not.toContain('Expected per month, never live');
        expect(headers()).not.toContain('Go live');
        expect(container.textContent).not.toContain('Chance to go live');
    });

    it('shows the monthly net at hazard 0 beside the user hazard, and the share sent live', () => {
        render(undefined);
        const unpriced = cell('Expected per month');
        render(1);
        expect(headers()).toContain('Expected per month, never live');
        expect(headers()).toContain('Go live');
        expect(cell('Expected per month, never live')).toBe(unpriced);
        expect(cell('Expected per month')).not.toBe(unpriced);
        expect(cell('Go live')).toMatch(/^\d+(\.\d)?%$/);
        expect(cell('Go live')).not.toBe('0%');
    });

    it('labels the hazard as your assumption, not a firm rule', () => {
        render(0.5);
        expect(hazardText()).toContain(
            'Chance to go live after a payout: 50% (your own guess).',
        );
        expect(hazardText()).not.toContain('\u{2014}');
    });

    it('words a hazard below one tenth of a percent with the digits it was entered with', () => {
        render(0.0004);
        expect(hazardText()).toContain(
            'Chance to go live after a payout: 0.04%',
        );
        expect(hazardText()).not.toContain('payout: 0% ');
    });

    it('words the continuation with the one lib text the advice note uses', () => {
        render(0.5, {
            ...payingScenario,
            instrument: InstrumentSymbol.MNQ,
            stopPoints: 10,
        });
        expect(hazardText()).toContain(
            liveTransferContinuationText(
                ENGINE_TEXT,
                LiveTransferContinuationKind.Modeled,
            ),
        );
    });

    it('words the unmodeled continuation with the one lib text the advice note uses', () => {
        render(0.5);
        expect(hazardText()).toContain(
            liveTransferContinuationText(
                ENGINE_TEXT,
                LiveTransferContinuationKind.NotModeled,
            ),
        );
    });

    it('says the payout that concludes an account is also a transfer chance', () => {
        render(0.5);
        expect(hazardText()).toContain(
            ENGINE_TEXT.t('simulator.liveTransfer.concludingPayout'),
        );
    });

    it('says the rest of the account is valued at $0 where no live plan is modeled for the scenario', () => {
        render(0.5);
        expect(hazardText()).toContain('counts as $0');
        expect(hazardText()).not.toContain('withdrawals');
    });

    it('says the live plan continues the account and adds only its recurring withdrawals where it is modeled', () => {
        render(0.5, {
            ...payingScenario,
            instrument: InstrumentSymbol.MNQ,
            stopPoints: 10,
        });
        const text = hazardText();
        expect(text).toContain('withdrawals');
        expect(text).toContain(
            'After that its regular live withdrawals count.',
        );
        expect(text).not.toContain('counts as $0');
    });

    it('says the live continuation ignores the funded day stop and rung sizing, and carries the live plan note, where it is modeled', () => {
        render(0.5, {
            ...payingScenario,
            instrument: InstrumentSymbol.MNQ,
            stopPoints: 10,
        });
        const text = hazardText();
        expect(text).toContain(
            ENGINE_TEXT.t('simulator.liveTransfer.unfollowedSettings'),
        );
        expect(text).toContain(
            ENGINE_TEXT.t(
                `simulator.liveTransfer.note.${LiveApplicabilityNote.MffuRapidEodLiveContractLimitDisputed}`,
            ),
        );
    });

    it('adds no continuation disclosure where the rest of the account is valued at $0', () => {
        render(0.5);
        const text = hazardText();
        expect(text).not.toContain(
            ENGINE_TEXT.t('simulator.liveTransfer.unfollowedSettings'),
        );
        expect(text).not.toContain(
            ENGINE_TEXT.t(
                `simulator.liveTransfer.note.${LiveApplicabilityNote.MffuRapidEodLiveContractLimitDisputed}`,
            ),
        );
    });

    it('says a transferred account keeps its slot to the end of the funded horizon', () => {
        render(0.5);
        expect(hazardText()).toContain(
            '“Expected per month” counts the chance that an account goes live and stops paying here. “Never live” leaves it out.',
        );
    });
});
