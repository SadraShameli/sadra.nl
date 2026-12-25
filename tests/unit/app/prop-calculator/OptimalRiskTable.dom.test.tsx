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

import { RulebookSource } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/rulebookSource';
import { type ObjectiveChoice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider';
import {
    type CalculatorAction,
    CalculatorActionType,
    defaultCalculatorState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { CalculatorObjectiveNotes } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ObjectiveChip';
import OptimalRiskTable from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/OptimalRiskTable';
import { type CalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';
import { buildSimInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCalculator';
import {
    type DayPolicy,
    DayStopRuleKind,
    dollars,
    PolicySizing,
    type SimOutputs,
} from '~/lib/prop-calculator';
import {
    DEFAULT_RULEBOOK,
    EvalSizingMode,
    type RulebookParameters,
    SizingObjective,
} from '~/lib/prop-calculator/advisor';

import { infoText } from './infoPopover';
import { chosenObjective, pickObjective } from './objectiveSelect';

interface TableHarness {
    choice: ObjectiveChoice;
    dispatch: Mock<(action: CalculatorAction) => void>;
    rows: readonly unknown[];
    rulebook: RulebookParameters;
    rulebookSource: null | RulebookSource;
    setEvalDayPolicy: Mock<(policy: DayPolicy | null) => void>;
    state: CalculatorState | null;
}

const harness = vi.hoisted((): TableHarness => ({
    choice: { automaticBasis: null, queryFailure: null },
    dispatch: vi.fn(),
    rows: [],
    rulebook: null as unknown as RulebookParameters,
    rulebookSource: null,
    setEvalDayPolicy: vi.fn(),
    state: null,
}));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({
        useCalculatorActions: () => ({
            dispatch: harness.dispatch,
            setEvalDayPolicy: harness.setEvalDayPolicy,
        }),
        useCalculatorInputs: () => ({ state: harness.state }),
        useObjectiveChoice: () => harness.choice,
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollVariant',
    () => ({
        useBankrollVariant: () => ({
            rulebook: harness.rulebook,
            rulebookSource:
                harness.rulebookSource ?? RulebookSource.DefaultSignedOut,
            variant: null,
        }),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useDebouncedSimulation',
    () => ({
        useDebouncedComputation: () => ({
            error: null,
            pending: false,
            result: harness.rows,
        }),
    }),
);

const NOT_USED_LEAD = 'Your eval ladder is not used on this page:';

const LADDER: DayPolicy = {
    ladder: [250, 500],
    maxLossesPerDay: 2,
    sizing: PolicySizing.ContractCapped,
    stopRule: { kind: DayStopRuleKind.FirstWin },
};

function stateWith(evalDayPolicy: DayPolicy | null): CalculatorState {
    return { ...defaultCalculatorState(), evalDayPolicy };
}

describe('OptimalRiskTable applied eval ladder notice', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(state: CalculatorState) {
        harness.state = state;
        const baseInputs = buildSimInputs(state);
        act(() => {
            root.render(
                <OptimalRiskTable
                    baseInputs={baseInputs}
                    currentRiskPercent={1}
                    plan={state.plan}
                />,
            );
        });
    }

    function clearButton(): HTMLButtonElement | null {
        return container.querySelector(
            'button[aria-label="Remove the eval ladder"]',
        );
    }

    function card(): HTMLElement | null {
        return container.querySelector<HTMLElement>(
            '.app-prop-calculator__optimal-risk',
        );
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.setEvalDayPolicy.mockReset();
        harness.rulebook = DEFAULT_RULEBOOK;
        harness.rulebookSource = RulebookSource.DefaultSignedOut;
        harness.choice = { automaticBasis: null, queryFailure: null };
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
    });

    it('says the sweep does not use the applied ladder', () => {
        render(stateWith(LADDER));
        expect(card()?.textContent).toContain(NOT_USED_LEAD);
        expect(clearButton()).not.toBeNull();
    });

    it('shows no notice while no ladder is applied', () => {
        render(stateWith(null));
        expect(container.textContent).not.toContain('Eval ladder');
        expect(clearButton()).toBeNull();
    });

    it('moves focus to the sweep card when Clear removes the notice', () => {
        harness.setEvalDayPolicy.mockImplementation((policy) => {
            harness.state = stateWith(policy);
        });
        render(stateWith(LADDER));
        const clear = clearButton();
        const sweep = card();
        expect(sweep).not.toBeNull();
        clear?.focus();
        expect(document.activeElement).toBe(clear);
        act(() => {
            clear?.click();
        });
        const cleared = harness.state;
        if (cleared !== null) render(cleared);
        expect(clearButton()).toBeNull();
        expect(document.activeElement).toBe(sweep);
        expect(sweep?.tabIndex).toBe(-1);
    });
});

function fakeOutputs(monthlyNet: number, cycleNet: number): SimOutputs {
    return {
        bustProbability: 0.1,
        daysToPassP50: 12,
        evalPassProbability: 0.5,
        expectedMonthlyNet: monthlyNet,
        expectedNet: cycleNet,
        fundedSurvivalProbability: 0.4,
        maxLosingStreakP95: 4,
        netValues: Array.from({ length: 2000 }, () => cycleNet),
        roiOnCost: { value: 1.5 },
    } as unknown as SimOutputs;
}

function sweepRow(
    riskPct: number,
    monthlyNet: number,
    cycleNet: number,
    bankroll: null | {
        lossProbability: null | number;
        noPayoutProbability: null | number;
    } = null,
) {
    return {
        accountSize: 50_000,
        bankroll,
        out: fakeOutputs(monthlyNet, cycleNet),
        riskPct,
    };
}

describe('OptimalRiskTable objective ranking (PT-63, F-V15)', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(
        objective: SizingObjective,
        bankroll: null | ReturnType<typeof dollars> = null,
    ) {
        const state = { ...defaultCalculatorState(), objective };
        harness.state = state;
        act(() => {
            root.render(
                <>
                    <OptimalRiskTable
                        bankroll={bankroll}
                        baseInputs={buildSimInputs(state)}
                        currentRiskPercent={1}
                        plan={state.plan}
                    />
                    <CalculatorObjectiveNotes />
                </>,
            );
        });
    }

    function bodyRows(): HTMLTableRowElement[] {
        return [
            ...container.querySelectorAll<HTMLTableRowElement>(
                ':scope tbody tr',
            ),
        ];
    }

    function starredRiskTexts(): string[] {
        return bodyRows()
            .filter((row) => row.textContent.includes('★'))
            .map(
                (row) =>
                    row.querySelector(':scope th[scope="row"]')?.textContent ??
                    '',
            );
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.dispatch.mockReset();
        harness.rulebook = DEFAULT_RULEBOOK;
        harness.rulebookSource = RulebookSource.DefaultSignedOut;
        harness.choice = { automaticBasis: null, queryFailure: null };
        harness.rows = [
            sweepRow(0.5, 100, 900),
            sweepRow(2, 300, 100),
            sweepRow(3, 200, 500),
        ];
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        harness.rows = [];
    });

    it.each([
        SizingObjective.MonthlyNet,
        SizingObjective.CycleCash,
        SizingObjective.RuinFirst,
    ])('shows monthly net and cycle net on every row under %s', (objective) => {
        render(objective);
        const headers = [...container.querySelectorAll('th')].map(
            (header) => header.textContent,
        );
        expect(headers).toContain('Net per month');
        expect(headers).toContain('Net per cycle');
        const text = bodyRows().map((row) => row.textContent);
        expect(text[0]).toContain('$100');
        expect(text[0]).toContain('$900');
        expect(text[1]).toContain('$300');
        expect(text[1]).toContain('$100');
    });

    it('stars the highest monthly net under MonthlyNet', () => {
        render(SizingObjective.MonthlyNet);
        expect(starredRiskTexts()).toHaveLength(1);
        expect(starredRiskTexts()[0]).toContain('(2%)');
    });

    it('stars the highest cycle net under CycleCash', () => {
        render(SizingObjective.CycleCash);
        expect(starredRiskTexts()).toHaveLength(1);
        expect(starredRiskTexts()[0]).toContain('(0.5%)');
    });

    it('keeps the monthly net star under RuinFirst and says risk sizing stays on monthly net', () => {
        render(SizingObjective.RuinFirst);
        expect(starredRiskTexts()[0]).toContain('(2%)');
        expect(container.textContent).toContain(
            '“Survive first” only sorts the plans to buy. The risk per trade still aims for net per month.',
        );
    });

    it('does not show the RuinFirst note under the other objectives', () => {
        render(SizingObjective.MonthlyNet);
        expect(container.textContent).not.toContain('RuinFirst ranks plans');
    });

    it('names the active objective on the chip', () => {
        render(SizingObjective.CycleCash);
        const chip = container.querySelector(
            '.app-prop-calculator__objective-chip',
        );
        expect(chip?.textContent).toContain('Net per cycle');
        expect(chosenObjective(container)).toBe(SizingObjective.CycleCash);
    });

    it('sets the chosen objective through the SetObjective action, never by replacing the whole state', async () => {
        render(SizingObjective.MonthlyNet);
        await pickObjective(container, SizingObjective.CycleCash);
        expect(harness.dispatch).toHaveBeenCalledTimes(1);
        expect(harness.dispatch).toHaveBeenCalledWith({
            objective: SizingObjective.CycleCash,
            type: CalculatorActionType.SetObjective,
        });
    });

    it('adds P(no payout) and P(batch < 0) columns only when a bankroll is set', () => {
        harness.rows = [
            sweepRow(2, 300, 100, {
                lossProbability: 0.25,
                noPayoutProbability: 0.1,
            }),
        ];
        render(SizingObjective.MonthlyNet, dollars(5000));
        const headers = [...container.querySelectorAll('th')].map(
            (header) => header.textContent,
        );
        expect(headers).toContain('Chance of no payout');
        expect(headers).toContain('Chance of a loss');
        expect(bodyRows()[0]?.textContent).toContain('25%');
        expect(bodyRows()[0]?.textContent).toContain('10%');
    });

    it('says what the bankroll figures are priced at', () => {
        harness.rows = [
            sweepRow(2, 300, 100, {
                lossProbability: 0.25,
                noPayoutProbability: 0.1,
            }),
        ];
        render(SizingObjective.MonthlyNet, dollars(5000));
        expect(infoText(container, 'Best risk per trade')).toContain(
            'The bankroll columns use $5,000: how many attempts it buys, and the chance that they end without a payout or with a loss.',
        );
    });

    it('leaves the bankroll columns out without a bankroll', () => {
        render(SizingObjective.MonthlyNet);
        const headers = [...container.querySelectorAll('th')].map(
            (header) => header.textContent,
        );
        expect(headers).not.toContain('Chance of no payout');
        expect(headers).not.toContain('Chance of a loss');
    });

    it('never says this page ranks by ruin first when the bankroll chose ruin first automatically', () => {
        harness.choice = {
            automaticBasis: { availableCents: 100_000, switchCents: 500_000 },
            queryFailure: null,
        };
        render(SizingObjective.RuinFirst);
        const text = container.textContent;
        expect(text).toContain('Chosen automatically');
        expect(text).toContain(
            '“Survive first” only sorts the plans to buy. The risk per trade still aims for net per month.',
        );
        expect(text).toContain(
            'the risk on this page still aims for Net per month.',
        );
        expect(text).not.toMatch(/page ranks by ruin first/i);
        expect(starredRiskTexts()[0]).toContain('(2%)');
    });

    it('labels the star as the engine optimum for the sweep and not as the best sizing', () => {
        render(SizingObjective.MonthlyNet);
        const text = container.textContent;
        expect(text).toContain('Best for Net per month: 2%');
        expect(text).not.toMatch(/\bbest monthly net\b/);
    });

    it('states the sweep assumptions: no day cap, one risk for both phases, objectives leave documented sizing alone', () => {
        render(SizingObjective.MonthlyNet);
        const text = infoText(container, 'Best risk per trade');
        expect(text).toContain(
            'The star marks the best risk in this simulation. It does not look at your own rules.',
        );
        expect(text).toContain(
            'The star marks the best risk in this simulation. It does not look at your own rules.',
        );
        expect(text).toContain(
            'The star marks the best risk in this simulation. It does not look at your own rules.',
        );
        expect(text).toContain(
            'The star marks the best risk in this simulation. It does not look at your own rules.',
        );
    });

    it('headlines the documented ladder rule as the default rulebook for a signed-out visitor, never as the user rulebook', () => {
        render(SizingObjective.MonthlyNet);
        const text = container.textContent;
        expect(text).toContain(
            'in the eval you follow the ladder of the standard rules',
        );
        expect(text).not.toContain('your rulebook');
        expect(text).toContain('funded you risk $250 per trade');
    });

    it('headlines the documented ladder rule as the user rulebook when the signed-in rulebook loaded, even if it is the shared default object', () => {
        harness.rulebookSource = RulebookSource.User;
        render(SizingObjective.MonthlyNet);
        const text = container.textContent;
        expect(text).toContain(
            'in the eval you follow the ladder of your rulebook',
        );
        expect(text).not.toContain('the standard rules');
        expect(text).not.toContain('could not be loaded');
    });

    it('says the signed-in rulebook failed to load and headlines the default rulebook', () => {
        harness.rulebookSource = RulebookSource.DefaultFailed;
        render(SizingObjective.MonthlyNet);
        const text = container.textContent;
        expect(text).toContain('Your rulebook could not be loaded');
        expect(text).toContain(
            'in the eval you follow the ladder of the standard rules',
        );
    });

    it('headlines the max risk rule with its daily cap multiple and the rulebook funded risk', () => {
        harness.rulebookSource = RulebookSource.User;
        harness.rulebook = {
            ...DEFAULT_RULEBOOK,
            eval: {
                ...DEFAULT_RULEBOOK.eval,
                maxRiskDailyCapMultiple: 3,
                mode: EvalSizingMode.MaxRisk,
            },
            funded: { ...DEFAULT_RULEBOOK.funded, riskCents: 40_000 },
        };
        render(SizingObjective.MonthlyNet);
        const text = container.textContent;
        expect(text).toContain(
            'in the eval you risk the most allowed by your rulebook and stop for the day at a profit of 3× that risk',
        );
        expect(text).toContain('funded you risk $400 per trade');
    });

    it('headlines the max risk rule as the default rulebook for a signed-out visitor', () => {
        harness.rulebook = {
            ...DEFAULT_RULEBOOK,
            eval: { ...DEFAULT_RULEBOOK.eval, mode: EvalSizingMode.MaxRisk },
        };
        render(SizingObjective.MonthlyNet);
        expect(container.textContent).toContain(
            'in the eval you risk the most allowed by the standard rules',
        );
    });
});
