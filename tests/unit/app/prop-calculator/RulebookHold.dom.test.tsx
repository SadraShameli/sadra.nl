import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useIsComputationHeld } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ComputationHold';
import { DeferredPanel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DeferredPanel';
import { RulebookHold } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/RulebookHold';
import { ToolRulebookStatus } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolRulebook';

const rulebook = vi.hoisted(() => ({ status: 'loading' }));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolRulebook',
    () => ({
        ToolRulebookStatus: {
            Failed: 'failed',
            Loading: 'loading',
            Ready: 'ready',
        },
        useToolRulebook: () => ({ status: rulebook.status }),
    }),
);

vi.mock('~/components/useIsNearViewport', () => ({
    useIsNearViewport: () => true,
}));

vi.unmock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/DeferredPanel',
);

function Panel() {
    return useIsComputationHeld() ? 'held' : 'running';
}

describe('RulebookHold', () => {
    let container: HTMLDivElement;
    let root: Root;

    function textWith(status: ToolRulebookStatus, children: ReactNode) {
        rulebook.status = status;
        act(() => root.render(<RulebookHold>{children}</RulebookHold>));
        return container.textContent;
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    it('computes nothing from the default rulebook while your own is loading', () => {
        expect(textWith(ToolRulebookStatus.Loading, <Panel />)).toBe('held');
        expect(textWith(ToolRulebookStatus.Ready, <Panel />)).toBe('running');
        expect(textWith(ToolRulebookStatus.Failed, <Panel />)).toBe('running');
    });

    it('also holds a panel that is already in view', () => {
        const panel = (
            <DeferredPanel>
                <Panel />
            </DeferredPanel>
        );
        expect(textWith(ToolRulebookStatus.Loading, panel)).toBe('held');
        expect(textWith(ToolRulebookStatus.Ready, panel)).toBe('running');
    });
});
