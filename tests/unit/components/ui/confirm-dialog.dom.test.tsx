import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ConfirmDialog, ConfirmTone } from '~/components/ui/confirm-dialog';

describe('ConfirmDialog', () => {
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        const container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    function confirmButton(tone?: ConfirmTone): Element | undefined {
        act(() => {
            root.render(
                <ConfirmDialog
                    confirmLabel="Confirm"
                    description="It cannot be undone."
                    onConfirm={vi.fn()}
                    open
                    title="Delete “Rapid 01”?"
                    tone={tone}
                />,
            );
        });
        return [...document.querySelectorAll('button')].find(
            (button) => button.textContent === 'Confirm',
        );
    }

    it('fills the last button with the danger colour', () => {
        const { classList } = confirmButton() ?? {};
        expect(classList?.contains('bg-destructive')).toBe(true);
        expect(classList?.contains('bg-transparent')).toBe(false);
    });

    it('keeps the plain button for a question that deletes nothing', () => {
        expect(
            confirmButton(ConfirmTone.Default)?.classList.contains(
                'bg-destructive',
            ),
        ).toBe(false);
    });
});
