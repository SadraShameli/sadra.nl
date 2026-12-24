import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import type * as Navigation from '~/lib/i18n/navigation';

import { Locale } from '~/lib/i18n/Locale';
import { homeSectionHref, HomeSectionId } from '~/lib/site/homeSections';
import { routes, sameOriginRoute } from '~/lib/site/routes';

import { withMessages } from '../../../stubs/withMessages';

const nextRouter = vi.hoisted(() => ({
    prefetch: vi.fn(),
    push: vi.fn(),
    replace: vi.fn(),
}));

vi.mock('next/navigation', () => ({
    permanentRedirect: vi.fn(),
    redirect: vi.fn(),
    usePathname: () => '/nl/profile/prop-calculator/simulator',
    useRouter: () => nextRouter,
}));

it('keeps a Dutch reader on Dutch pages and hides the prefix from the app', async () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const { Link, usePathname, useRouter } = await vi.importActual<
        typeof Navigation
    >('~/lib/i18n/navigation');
    function Probe() {
        const router = useRouter();
        return (
            <>
                <output>{usePathname()}</output>
                <Link href={routes.contact}>page</Link>
                <Link href={homeSectionHref(HomeSectionId.About)}>section</Link>
                <Link href="https://example.com/x">external</Link>
                <button
                    onClick={() => {
                        router.push(
                            sameOriginRoute(routes.profile.index, 'tab=a'),
                        );
                        router.replace('?tab=b', { scroll: false });
                    }}
                    type="button"
                />
            </>
        );
    }
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    await act(async () => {
        root.render(withMessages(Locale.Dutch, <Probe />));
    });

    expect(container.querySelector('output')?.textContent).toBe(
        routes.propCalculator.simulator,
    );
    expect(
        [...container.querySelectorAll('a')].map((link) =>
            link.getAttribute('href'),
        ),
    ).toEqual(['/nl/contact', '/nl#about', 'https://example.com/x']);
    act(() => container.querySelector('button')?.click());
    expect(nextRouter.push).toHaveBeenCalledWith('/nl/profile?tab=a');
    expect(nextRouter.replace).toHaveBeenCalledWith('?tab=b', {
        scroll: false,
    });
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
});
