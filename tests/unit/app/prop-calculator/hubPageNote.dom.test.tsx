import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import PropertyCalculatorPage from '~/app/[locale]/(dashboard)/profile/prop-calculator/page';

import { resolveServerTree } from '../resolveServerTree';

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/hub/HubAccountsTeaser',
    () => ({
        HubAccountsTeaser: () => null,
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/hub/HubRecentTools',
    () => ({
        HubRecentTools: () => null,
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/HubToolCards',
    () => ({
        HubToolCards: () => null,
    }),
);

describe('the hub page note', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(async () => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        const page = await resolveServerTree(PropertyCalculatorPage());
        act(() => {
            root.render(page);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    it('says in one line what the page is for and that the tools share the inputs', () => {
        expect(
            container.querySelector(':scope header p')?.textContent,
        ).toContain(
            'Test a challenge with the real rules of each firm; every tool shares your inputs.',
        );
    });

    it('leaves the main landmark to the dashboard and has one h1', () => {
        expect(container.querySelectorAll(':scope main')).toHaveLength(0);
        expect(container.querySelectorAll(':scope h1')).toHaveLength(1);
    });
});
