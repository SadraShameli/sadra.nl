import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import LadderLabPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/LadderLabPanel';
import { ladderSearchInputsFor } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ladderLabRestore';
import {
    type LadderLabForm,
    type LadderResultSlot,
    LadderSlotEvent,
    ladderSlotFor,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ladderResultSlot';
import {
    type LadderProgress,
    LadderRunPhase,
    type LadderSearchState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ladderSearchTypes';
import { formatWholeOrCentsCurrency } from '~/lib/format';
import {
    ApexVariant,
    DayStopRuleKind,
    FirmId,
    INSTRUMENTS,
    InstrumentSymbol,
    type LadderScore,
    type Plan,
    RungSizing,
    type SimInputs,
} from '~/lib/prop-calculator';
import { findFirm } from '~/lib/prop-calculator/firms';

import { TOOLS_TEXT } from '../../../stubs/toolsText';
import {
    isRowActionDisabled,
    openRowActions,
    rowActionLabels,
} from '../../components/rowActionsMenu';
import {
    labelledControl,
    labelledSelect,
    selectedText,
} from './labelledControl';

interface RestoreHarness {
    ladderSlot: LadderResultSlot | null;
}

const harness = vi.hoisted((): RestoreHarness => ({ ladderSlot: null }));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({
        useCalculatorActions: () => ({
            dispatch: vi.fn(),
            setRungSizing: vi.fn(),
            writeLadderSlot: vi.fn(),
        }),
        useCalculatorInputs: () => ({ state: { objective: 'monthly-net' } }),
        useLabSlots: () => ({ ladderSlot: harness.ladderSlot }),
        useObjectiveChoice: () => ({
            automaticBasis: null,
            queryFailure: null,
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

const BASE_INPUTS: SimInputs = {
    commissionPerRoundTrip: 4,
    copyAccounts: 1,
    fundedHorizonDays: 60,
    instrument: InstrumentSymbol.NQ,
    maxEvalDays: 60,
    plan: apexPlan(),
    riskPerTrade: 250,
    rrRatio: 2,
    rungSizing: RungSizing.CapToCushion,
    seed: 42,
    stopPoints: 10,
    tradesPerDay: 2,
    trials: 2000,
    winrate: 0.4,
};

const STORED_FORM: LadderLabForm = {
    displayInstrument: InstrumentSymbol.ES,
    grid: { lo: 150, max: 450, slots: 3, step: 50 },
    rungSizing: RungSizing.SkipIfUnaffordable,
    sims: 1234,
    stopRule: { k: 3, kind: DayStopRuleKind.AfterKLosses },
};

const SCORE: LadderScore = {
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

const PROGRESS: LadderProgress = {
    completed: 17,
    elapsedMs: 400,
    etaMs: 100,
    total: 40,
};

function rowActions(): string[] {
    openRowActions('200 / 300 / 400');
    return rowActionLabels();
}

function searchInputs() {
    return ladderSearchInputsFor(BASE_INPUTS, STORED_FORM);
}

function succeeded(): LadderSearchState {
    return {
        phase: LadderRunPhase.Succeeded,
        progress: { ...PROGRESS, completed: 40 },
        result: {
            byCost: [SCORE],
            byPassRate: [SCORE],
            bySpeed: [SCORE],
            droppedAliasCount: 0,
            frontier: [SCORE],
            gridSize: 40,
            laddersScored: 40,
            unscorableCount: 0,
        },
    };
}

function succeededSlot(): LadderResultSlot {
    const slot = ladderSlotFor(
        LadderSlotEvent.Completed,
        succeeded(),
        searchInputs(),
        STORED_FORM.displayInstrument,
    );
    if (slot === null) throw new Error('no slot');
    return slot;
}

describe('LadderLabPanel restored from the result slot', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(base: SimInputs) {
        act(() => {
            root.render(
                <LadderLabPanel
                    activePolicy={null}
                    baseInputs={base}
                    onApply={vi.fn()}
                />,
            );
        });
    }

    function fieldValue(label: string): string {
        return labelledControl(container, label, HTMLInputElement).value;
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.ladderSlot = null;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    it('shows the cancelled by navigation notice with the progress and no ranked rows', () => {
        harness.ladderSlot = {
            cancelledByNavigation: true,
            displayInstrument: STORED_FORM.displayInstrument,
            inputs: searchInputs(),
            result: { phase: LadderRunPhase.Cancelled, progress: PROGRESS },
        };
        render(BASE_INPUTS);
        expect(container.textContent).toContain(
            'Search stopped because you left the page after 17 of 40 ladders.',
        );
        expect(container.querySelector('tbody')).toBeNull();
        expect(fieldValue('Simulations per ladder')).toBe('1234');
    });

    it('shows the plain cancelled notice when the user cancelled', () => {
        harness.ladderSlot = {
            cancelledByNavigation: false,
            displayInstrument: STORED_FORM.displayInstrument,
            inputs: searchInputs(),
            result: { phase: LadderRunPhase.Cancelled, progress: PROGRESS },
        };
        render(BASE_INPUTS);
        expect(container.textContent).toContain('Search stopped after 17');
        expect(container.textContent).not.toContain(
            'Search stopped because you left the page',
        );
    });

    it('restores the form, the display instrument and the ranked rows with Apply on', () => {
        harness.ladderSlot = succeededSlot();
        render(BASE_INPUTS);
        expect(fieldValue('Lowest risk ($)')).toBe('150');
        expect(fieldValue('Highest risk ($)')).toBe('450');
        expect(fieldValue('Difference between risks ($)')).toBe('50');
        expect(fieldValue('Trades in the ladder')).toBe('3');
        expect(fieldValue('Simulations per ladder')).toBe('1234');
        expect(selectedText(labelledSelect(container, 'Instrument'))).toBe(
            `${InstrumentSymbol.ES} (${formatWholeOrCentsCurrency(INSTRUMENTS[InstrumentSymbol.ES].pointValue)} per point)`,
        );
        const rungSelect = labelledSelect(
            container,
            TOOLS_TEXT.t('rungSizing.title'),
        );
        expect(selectedText(rungSelect)).toBe(
            TOOLS_TEXT.t(`rungSizing.label.${RungSizing.SkipIfUnaffordable}`),
        );
        const dayStopLabel = container.querySelector(
            'label[for="ladder-day-stop-rule"]',
        );
        expect(dayStopLabel?.textContent).toBe('Stop for the day');
        expect(
            container.querySelector('#ladder-day-stop-rule')?.textContent,
        ).toContain('number of losses');
        expect(container.textContent).toContain('Ladders (1)');
        expect(container.textContent).toContain(
            'Compared 40 ladders out of 40 in 0.4 s; 0 were the same as another one.',
        );
        expect(container.textContent).not.toContain(
            'Your inputs changed. Run the search again before you use a ladder.',
        );
        expect(rowActions()).toEqual(['Use']);
        expect(isRowActionDisabled('Use')).toBe(false);
    });

    it('says the inputs changed and turns Apply off when the calculator inputs moved on', () => {
        harness.ladderSlot = succeededSlot();
        render({ ...BASE_INPUTS, winrate: 0.55 });
        expect(container.textContent).toContain(
            'Your inputs changed. Run the search again before you use a ladder.',
        );
        expect(container.textContent).toContain('Ladders (1)');
        expect(rowActions()).toEqual(['Use']);
        expect(isRowActionDisabled('Use')).toBe(true);
    });
});
