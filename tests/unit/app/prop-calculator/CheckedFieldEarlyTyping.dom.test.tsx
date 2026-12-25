import { act } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CheckedField } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/CheckedField';

describe('CheckedField before the page is interactive', () => {
    let container: HTMLDivElement;
    let root: null | Root = null;
    const onTextChange = vi.fn<(canonical: string) => void>();
    const field = (
        <CheckedField
            id="sims"
            isWhole
            label="Simulations"
            onTextChange={onTextChange}
            text="4000"
        />
    );

    function hydrateAfterTyping(typed: null | string) {
        container.innerHTML = renderToString(field);
        const input = container.querySelector('input');
        if (input !== null && typed !== null) input.value = typed;
        act(() => {
            root = hydrateRoot(container, field);
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        onTextChange.mockClear();
        container = document.createElement('div');
        document.body.append(container);
    });

    afterEach(() => {
        act(() => root?.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    it('takes over what was typed, so the field never shows a value the page does not use', () => {
        hydrateAfterTyping('200');
        expect(onTextChange).toHaveBeenCalledExactlyOnceWith('200');
    });

    it('refuses an edit of the grouped number that can mean two amounts', () => {
        hydrateAfterTyping('4,00');
        expect(onTextChange).toHaveBeenCalledExactlyOnceWith('4,00');
    });

    it('reports nothing when nobody typed', () => {
        hydrateAfterTyping(null);
        expect(onTextChange).not.toHaveBeenCalled();
    });
});
