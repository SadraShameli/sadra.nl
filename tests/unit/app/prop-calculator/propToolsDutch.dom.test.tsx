import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { describeUnscorableLadderRun } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ladderUnscorable';
import ResultsPanel from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ResultsPanel';
import {
    type CalculatorState,
    LabLinkStatus,
    LinkParameter,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';
import { decodeState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/urlState';
import { buildSimInputs } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCalculator';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { simulate } from '~/lib/prop-calculator';
import { ALL_FIRMS } from '~/lib/prop-calculator/firms';

import { TOOLS_TEXT } from '../../../stubs/toolsText';
import { withMessages } from '../../../stubs/withMessages';

const DUTCH_TOOLS_TEXT = textIn(Locale.Dutch, 'propTools');

describe('the prop calculator tools in Dutch', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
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

    it('renders the results panel with Dutch labels and figures', () => {
        const inputs = buildSimInputs({
            ...defaultCalculatorState(),
            maxAttempts: 3,
            trials: 200,
        });
        const result = simulate(inputs);
        act(() => {
            root.render(
                withMessages(
                    Locale.Dutch,
                    <ResultsPanel
                        isPending={false}
                        onPin={vi.fn()}
                        onUnpin={vi.fn()}
                        pinned={null}
                        plan={inputs.plan}
                        result={{ ...result, expectedAttempts: 2.25 }}
                    />,
                ),
            );
        });
        const text = container.textContent;
        for (const label of [
            'Resultaten',
            'Scenario vastzetten',
            'Eval geslaagd',
            'Netto per maand (schatting)',
            'Langste verliesreeks',
            'Cijfers per cyclus',
        ]) {
            expect(text).toContain(label);
        }
        expect(text).toContain('2,25');
        expect(text).not.toContain('Eval pass');
        expect(text).not.toContain('Monthly net');
    });

    it('writes a chance no trial reached as a Dutch bound, never as 0%', () => {
        const inputs = buildSimInputs({
            ...defaultCalculatorState(),
            trials: 200,
            winrate: 0.02,
        });
        const result = simulate(inputs);
        expect(result.evalPassProbability).toBe(0);
        act(() => {
            root.render(
                withMessages(
                    Locale.Dutch,
                    <ResultsPanel
                        isPending={false}
                        onPin={vi.fn()}
                        onUnpin={vi.fn()}
                        pinned={null}
                        plan={inputs.plan}
                        result={result}
                    />,
                ),
            );
        });
        expect(container.textContent).toContain('Eval geslaagdonder 1,5%');
        expect(container.textContent).toContain('boven 98,5% verloren');
        expect(container.textContent).not.toMatch(/(?<![-−\d])(?:0|100),0%/u);
    });

    it('writes the ladder note in both languages without grouping its counts', () => {
        const run = { laddersScored: 1234, unscorableCount: 12 };
        expect(describeUnscorableLadderRun(DUTCH_TOOLS_TEXT, run)).toBe(
            '12 van 1234 ladders slaagden in minder dan 2% van de simulaties voor de eval en tellen in geen enkele sortering mee.',
        );
        expect(describeUnscorableLadderRun(TOOLS_TEXT, run)).toBe(
            '12 of 1234 ladders passed the eval in under 2% of trials and are left out of every ranking.',
        );
    });

    it('writes a refused link parameter in the language of the page', () => {
        const state: CalculatorState = decodeState(
            new URLSearchParams({ ds: 'not-json!' }),
            ALL_FIRMS,
            defaultCalculatorState(),
        );
        const outcome = state.linkParameters[LinkParameter.DayStop];
        expect(
            outcome.status === LabLinkStatus.Rejected
                ? errorTextIn(Locale.Dutch)(outcome.issue)
                : null,
        ).toBe(
            'de parameter voor de dagstopregel is geen leesbare base64-JSON',
        );
    });
});
