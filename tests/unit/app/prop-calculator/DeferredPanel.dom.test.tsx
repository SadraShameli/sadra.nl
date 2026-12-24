import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import { useIsComputationHeld } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ComputationHold';
import { DeferredPanel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DeferredPanel';

vi.unmock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DeferredPanel',
);

function Panel() {
    return (
        <>
            <h2 id="review-panel">Review panel</h2>
            <p>{useIsComputationHeld() ? 'held' : 'running'}</p>
        </>
    );
}

it.each(['Tab', 'find', 'print', 'anchor'])(
    'shows its panel at once and only holds the computation until %s',
    (trigger) => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        const container = document.createElement('div');
        document.body.append(container);
        const root = createRoot(container);
        try {
            act(() =>
                root.render(
                    <DeferredPanel>
                        <Panel />
                    </DeferredPanel>,
                ),
            );
            expect(container.querySelector('h2')?.textContent).toBe(
                'Review panel',
            );
            expect(container.querySelector('p')?.textContent).toBe('held');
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
            expect(container.querySelector('p')?.textContent).toBe('running');
        } finally {
            act(() => root.unmount());
            window.history.replaceState(null, '', '/');
            container.remove();
            vi.unstubAllGlobals();
        }
    },
);
