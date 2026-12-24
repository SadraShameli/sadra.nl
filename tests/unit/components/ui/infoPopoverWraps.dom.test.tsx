import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import InfoPopover from '~/components/ui/info-popover';

const LONG_ADDRESS = `example.com/${'a'.repeat(80)}`;

describe('InfoPopover', () => {
    afterEach(() => {
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('breaks a long web address instead of letting it run out of the popup', () => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        const container = document.createElement('div');
        document.body.append(container);
        const root = createRoot(container);
        act(() => {
            root.render(
                <InfoPopover title="Firm">
                    <p>{LONG_ADDRESS}</p>
                </InfoPopover>,
            );
        });
        act(() => container.querySelector('button')?.click());
        const paragraph = [...document.querySelectorAll('p')].find(
            (element) => element.textContent === LONG_ADDRESS,
        );

        expect(paragraph?.closest('.wrap-break-word')).toBeInstanceOf(
            HTMLElement,
        );
        act(() => root.unmount());
    });
});
