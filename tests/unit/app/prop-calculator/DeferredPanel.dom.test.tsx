import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import { DeferredPanel } from '~/app/[locale]/(dashboard)/prop-calculator/_components/DeferredPanel';

vi.unmock(
    '~/app/[locale]/(dashboard)/prop-calculator/_components/DeferredPanel',
);

it.each(['Tab', 'find', 'print', 'anchor'])(
    'exposes an accessible heading before activation by %s',
    (trigger) => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        const container = document.createElement('div');
        document.body.append(container);
        const root = createRoot(container);
        const heading = { id: 'review-panel', title: 'Review panel' };
        try {
            act(() =>
                root.render(
                    <DeferredPanel heading={heading}>
                        <h2 id={heading.id}>{heading.title}</h2>
                        <p>Calculated result</p>
                    </DeferredPanel>,
                ),
            );
            expect(container.querySelector('h2')?.textContent).toBe(
                heading.title,
            );
            expect(
                container.querySelector('[aria-busy="true"]'),
            ).not.toBeNull();
            expect(container.textContent).not.toContain('Calculated result');
            act(() => {
                if (trigger === 'anchor') {
                    window.history.replaceState(null, '', '#review-panel');
                    window.dispatchEvent(new Event('hashchange'));
                } else if (trigger === 'print') {
                    window.dispatchEvent(new Event('beforeprint'));
                } else
                    window.dispatchEvent(
                        new KeyboardEvent('keydown', {
                            ctrlKey: trigger === 'find',
                            key: trigger === 'Tab' ? 'Tab' : 'f',
                        }),
                    );
            });
            expect(
                container.querySelectorAll('h2[id="review-panel"]'),
            ).toHaveLength(1);
            expect(container.textContent).toContain('Calculated result');
            expect(container.querySelector('[aria-busy="true"]')).toBeNull();
        } finally {
            act(() => root.unmount());
            window.history.replaceState(null, '', '/');
            container.remove();
            vi.unstubAllGlobals();
        }
    },
);
