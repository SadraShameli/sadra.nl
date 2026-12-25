import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { NumberStepper } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/NumberStepper';

function ControlledStepper({ start = '' }: { readonly start?: string }) {
    const [value, setValue] = useState(start);
    return (
        <NumberStepper
            id="weight"
            label="Weight"
            onChange={setValue}
            step={2.5}
            value={value}
        />
    );
}

describe('NumberStepper', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => root.render(<ControlledStepper />));
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    function shown(): number {
        return Number(container.querySelector('input')?.value);
    }

    function button(name: string): HTMLButtonElement {
        const found = container.querySelector(
            `[aria-label="${CSS.escape(name)}"]`,
        );
        if (!(found instanceof HTMLButtonElement)) throw new TypeError(name);
        return found;
    }

    function press(event: 'pointerdown' | 'pointerup') {
        act(() => {
            button('Increase Weight').dispatchEvent(
                new PointerEvent(event, { bubbles: true }),
            );
        });
    }

    it('climbs in single steps while the button is held, and stops after it', () => {
        press('pointerdown');
        expect(shown()).toBe(2.5);
        act(() => {
            vi.advanceTimersByTime(1000);
        });
        const afterOneSecond = shown();
        expect(afterOneSecond).toBeGreaterThan(2.5);
        expect(afterOneSecond).toBeLessThanOrEqual(15);
        press('pointerup');
        act(() => {
            vi.advanceTimersByTime(1000);
        });
        expect(shown()).toBe(afterOneSecond);
    });

    it('steps once for a key press', () => {
        act(() => button('Increase Weight').click());
        expect(shown()).toBe(2.5);
    });

    it.each([
        ['82,5', '85'],
        ['1,250', '1252.5'],
        ['heavy', 'heavy'],
    ])('steps on from %s as it was typed', (typed, expected) => {
        act(() => root.render(<ControlledStepper key={typed} start={typed} />));
        act(() => button('Increase Weight').click());
        expect(container.querySelector('input')?.value).toBe(expected);
    });

    it('greys out minus at zero', () => {
        expect(button('Decrease Weight').disabled).toBe(true);
        act(() => button('Increase Weight').click());
        expect(button('Decrease Weight').disabled).toBe(false);
    });
});
