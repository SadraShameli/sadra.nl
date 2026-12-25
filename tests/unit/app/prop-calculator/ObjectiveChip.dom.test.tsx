import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ObjectiveSelect } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ObjectiveChip';
import { SizingObjective } from '~/lib/prop-calculator/advisor';
import { RankingSurface } from '~/lib/prop-calculator/advisor/actions';

import { objectiveSelect } from './objectiveSelect';

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CalculatorProvider',
    () => ({}),
);

describe('ObjectiveSelect', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(
                <ObjectiveSelect
                    note={{ isWarning: false, text: 'A note.' }}
                    objective={SizingObjective.MonthlyNet}
                    onChange={vi.fn()}
                    surface={RankingSurface.DocumentedRules}
                />,
            );
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    it('puts the note directly under the choice, in room that is always there', () => {
        const trigger = objectiveSelect(container);
        const note = document.querySelector(
            `#${CSS.escape(trigger.getAttribute('aria-describedby') ?? '')}`,
        );
        expect(note?.textContent).toBe('A note.');
        expect(trigger.nextElementSibling).toBe(note);
        expect(note?.classList.contains('min-h-22')).toBe(true);
    });
});
