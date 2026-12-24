import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';

import Navbar from '~/app/[locale]/(app)/_components/Navbar';
import { RouteSubnavLayout } from '~/app/[locale]/(app)/_components/RouteSubnav';
import { routes } from '~/lib/site/routes';

const pathnameReady = vi.hoisted(() => Promise.withResolvers<undefined>());

vi.mock('next/navigation', async () => {
    const { use } = await import('react');
    return {
        usePathname: () => {
            use(pathnameReady.promise);
            return routes.lifting.body;
        },
    };
});

it('renders the section links ahead of the page while the pathname is pending', () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(
        <>
            <Navbar accountMenu={null} menuExtras={{}} />
            <RouteSubnavLayout
                ariaLabel="Lifting"
                items={[
                    { href: routes.lifting.body, labelKey: 'lifting.body' },
                ]}
            >
                <main>Page content</main>
            </RouteSubnavLayout>
        </>,
    );

    const subnav = container.querySelector('nav[aria-label="Lifting"]');
    expect(subnav?.querySelector('a')?.getAttribute('href')).toBe(
        routes.lifting.body,
    );
    const layout = container.querySelector(
        ':scope > header + [data-slot="route-subnav-layout"]',
    );
    expect(layout?.contains(subnav)).toBe(true);
    expect(layout?.querySelector('main')?.textContent).toBe('Page content');
    expect(container.querySelector('#navbar-subnav-slot')).toBeNull();
});
