import { describe, expect, it } from 'vitest';

import {
    subnavGroup,
    subnavHref,
} from '~/app/[locale]/(app)/_components/routeSubnavLinks';

describe('subnavHref', () => {
    it('appends the query to an item that opts in', () => {
        expect(
            subnavHref(
                {
                    carriesQuery: true,
                    href: '/profile/prop-calculator/analysis',
                },
                'firm=apex&wr=0.400',
            ),
        ).toBe('/profile/prop-calculator/analysis?firm=apex&wr=0.400');
    });

    it('leaves an item without the opt-in on its base href', () => {
        expect(
            subnavHref({ href: '/profile/prop-calculator/rules' }, 'firm=apex'),
        ).toBe('/profile/prop-calculator/rules');
        expect(
            subnavHref(
                { carriesQuery: false, href: '/profile/prop-calculator/rules' },
                'firm=apex',
            ),
        ).toBe('/profile/prop-calculator/rules');
    });

    it('gives the base href for an empty query or a bare question mark', () => {
        expect(subnavHref({ carriesQuery: true, href: '/a' }, '')).toBe('/a');
        expect(subnavHref({ carriesQuery: true, href: '/a' }, '?')).toBe('/a');
    });

    it('uses an item own query in place of the shared one, still only when it opts in', () => {
        expect(
            subnavHref(
                { carriesQuery: true, href: '/a', query: 'x=1&lab=L' },
                'x=1',
            ),
        ).toBe('/a?x=1&lab=L');
        expect(
            subnavHref({ carriesQuery: false, href: '/a', query: 'x=1' }, ''),
        ).toBe('/a');
    });

    it('does not double a leading question mark', () => {
        expect(subnavHref({ carriesQuery: true, href: '/a' }, '?x=1')).toBe(
            '/a?x=1',
        );
    });
});

describe('a nav item that groups several pages', () => {
    const progress = subnavGroup('lifting.progress', [
        { href: '/profile/lifting/analytics', labelKey: 'lifting.analytics' },
        { href: '/profile/lifting/body', labelKey: 'lifting.body' },
    ]);

    it('links to its first page', () => {
        expect(progress.href).toBe('/profile/lifting/analytics');
    });
});
