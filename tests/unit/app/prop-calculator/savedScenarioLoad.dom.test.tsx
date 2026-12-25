import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { CalculatorToolbar } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorToolbar';
import { type CalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';
import {
    encodeState,
    type SavedScenarioRecord,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/urlState';
import { Locale } from '~/lib/i18n/Locale';
import {
    type DayPolicy,
    DayStopRuleKind,
    PolicySizing,
} from '~/lib/prop-calculator';
import { ALL_FIRMS } from '~/lib/prop-calculator/firms';

import { namedCalculatorState } from '../../../stubs/namedCalculatorState';
import { withMessages } from '../../../stubs/withMessages';

const harness = vi.hoisted(() => ({
    applyState: vi.fn<(state: CalculatorState) => void>(),
    onLoad: null as ((record: SavedScenarioRecord) => void) | null,
    query: '',
    state: null as CalculatorState | null,
}));
const info = vi.hoisted(() => vi.fn<(text: string) => void>());

vi.mock('sonner', () => ({ toast: { info } }));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({
        useCalculatorActions: () => ({ applyState: harness.applyState }),
        useCalculatorInputs: () => ({
            encodeOptions: {},
            firms: ALL_FIRMS,
            state: harness.state,
        }),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ShareLinkButton',
    () => ({ default: () => null }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/SavedScenarios',
    () => ({
        default: (properties: {
            onLoad: (record: SavedScenarioRecord) => void;
            query: string;
        }) => {
            harness.onLoad = properties.onLoad;
            harness.query = properties.query;
            return null;
        },
    }),
);

const POLICY: DayPolicy = {
    ladder: [400, 600],
    maxLossesPerDay: null,
    sizing: PolicySizing.ContractCapped,
    stopRule: { kind: DayStopRuleKind.None },
};

const PLAIN: CalculatorState = defaultCalculatorState();
const FILLED: CalculatorState = {
    ...namedCalculatorState(),
    dayStop: { kind: DayStopRuleKind.FirstWin },
    evalDayPolicy: POLICY,
};

function load(params: string): CalculatorState {
    act(() => harness.onLoad?.({ name: 'A', params, savedAt: 0 }));
    const [state] = harness.applyState.mock.lastCall ?? [];
    if (state === undefined) throw new Error('nothing was loaded');
    return state;
}

describe('loading a saved scenario', () => {
    let container: HTMLDivElement;
    let root: Root;

    function savedQueryOf(state: CalculatorState): string {
        show(state);
        return harness.query;
    }

    function show(state: CalculatorState, locale = Locale.English): void {
        harness.state = state;
        act(() => {
            root.render(withMessages(locale, <CalculatorToolbar />));
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.applyState.mockReset();
        info.mockReset();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    it('loads without the day stop, ladder and portfolio it was saved without', () => {
        const params = savedQueryOf(PLAIN);
        show(FILLED);
        const loaded = load(params);
        expect(loaded.dayStop).toEqual({ kind: DayStopRuleKind.None });
        expect(loaded.evalDayPolicy).toBeNull();
        expect(loaded.portfolio).toEqual([]);
        expect(info).not.toHaveBeenCalled();
    });

    it('loads the day stop, ladder and portfolio it was saved with', () => {
        const params = savedQueryOf(FILLED);
        show(PLAIN);
        const loaded = load(params);
        expect(loaded.dayStop).toEqual(FILLED.dayStop);
        expect(loaded.evalDayPolicy).toEqual(POLICY);
        expect(loaded.portfolio).toEqual(FILLED.portfolio);
        expect(info).not.toHaveBeenCalled();
    });

    it('says what it cleared when an older scenario does not tell', () => {
        const older = encodeState(PLAIN).toString();
        show(FILLED);
        expect(load(older).evalDayPolicy).toBeNull();
        expect(info).toHaveBeenCalledExactlyOnceWith(
            'This older scenario does not say whether it had a stop for the day, an eval ladder or a portfolio, so that was cleared.',
        );
        info.mockReset();
        show({ ...PLAIN, evalDayPolicy: POLICY }, Locale.Dutch);
        load(older);
        expect(info).toHaveBeenCalledExactlyOnceWith(
            'In dit oudere scenario staat niet of er een evalladder bij hoorde, dus dat is gewist.',
        );
    });

    it('says nothing about an older scenario when there was nothing to clear', () => {
        show(PLAIN);
        load(encodeState(PLAIN).toString());
        expect(info).not.toHaveBeenCalled();
    });
});
