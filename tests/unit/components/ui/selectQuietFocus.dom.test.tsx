import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';

function option(): HTMLElement {
    const item = document.querySelector<HTMLElement>(
        '[data-slot="select-item"]',
    );
    if (item === null) throw new Error('the list has no option');
    return item;
}

async function settle(): Promise<void> {
    await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
    });
}

describe('Select gives the focus back to its field', () => {
    let container: HTMLDivElement;
    let root: Root;

    function field(): HTMLButtonElement {
        const trigger = container.querySelector<HTMLButtonElement>(
            '[data-slot="select-trigger"]',
        );
        if (trigger === null) throw new Error('the select has no field');
        return trigger;
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        Element.prototype.scrollIntoView = vi.fn();
        Element.prototype.hasPointerCapture = vi.fn(() => false);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(
                <Select>
                    <SelectTrigger aria-label="Firm">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="apex">Apex</SelectItem>
                    </SelectContent>
                </Select>,
            );
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('without the keyboard ring after a choice with the mouse', async () => {
        act(() => {
            field().dispatchEvent(
                new MouseEvent('pointerdown', { bubbles: true, button: 0 }),
            );
            field().click();
        });
        await settle();
        const focus = vi.spyOn(field(), 'focus');
        act(() => {
            option().dispatchEvent(
                new KeyboardEvent('keyup', { bubbles: true, key: 'Shift' }),
            );
            option().dispatchEvent(
                new MouseEvent('pointerup', { bubbles: true, button: 0 }),
            );
            option().click();
        });
        await settle();
        expect(focus).toHaveBeenCalledExactlyOnceWith({
            focusVisible: false,
            preventScroll: true,
        });
    });

    it('with the keyboard ring after a choice with the keyboard', async () => {
        act(() => {
            field().dispatchEvent(
                new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
            );
        });
        await settle();
        const focus = vi.spyOn(field(), 'focus');
        act(() => {
            option().dispatchEvent(
                new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
            );
        });
        await settle();
        expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    });
});
