import type * as NextLink from 'next/link';

import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RouteSubnavLayout } from '~/app/[locale]/(app)/_components/RouteSubnav';
import { subnavGroup } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import { SectionPageTabs } from '~/app/[locale]/(app)/_components/SectionPageTabs';

const link = vi.hoisted(() => ({ pending: false }));

vi.mock('next/navigation', () => ({
    usePathname: () => '/section/analytics',
}));
vi.mock('next/link', async (importOriginal) => ({
    ...(await importOriginal<typeof NextLink>()),
    useLinkStatus: () => link,
}));

const NAVIGATIONS: readonly [string, ReactNode][] = [
    [
        'section bar',
        <RouteSubnavLayout
            items={[
                { href: '/section/analytics', labelKey: 'lifting.analytics' },
            ]}
            key="bar"
        >
            {null}
        </RouteSubnavLayout>,
    ],
    [
        'page tabs',
        <SectionPageTabs
            items={[
                subnavGroup('lifting.progress', [
                    {
                        href: '/section/analytics',
                        labelKey: 'lifting.analytics',
                    },
                    { href: '/section/body', labelKey: 'lifting.body' },
                ]),
            ]}
            key="tabs"
            label="Section pages"
        />,
    ],
];

describe('a navigation that is still loading', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    it.each(NAVIGATIONS)(
        'shows on the links of the %s',
        (_name, navigation) => {
            for (const pending of [true, false]) {
                link.pending = pending;
                act(() => {
                    root.render(<div key={String(pending)}>{navigation}</div>);
                });
                const label = container.querySelector<HTMLElement>(
                    ':scope nav a > span',
                );
                expect(label?.textContent).toBe('Analytics');
                expect(label?.dataset.pending).toBe(String(pending));
            }
        },
    );
});
