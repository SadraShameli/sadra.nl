import { describe, expect, it } from 'vitest';

import {
    featuredProjectAnchor,
    featuredProjectHref,
    FeaturedProjectId,
} from '~/lib/site/featuredProject';

describe('featured project links', () => {
    it.each(Object.values(FeaturedProjectId))(
        'points at the place of %s on the homepage',
        (id) => {
            const url = new URL(featuredProjectHref(id), 'https://sadra.nl');
            expect(url.pathname).toBe('/');
            expect(url.hash).toBe(`#${featuredProjectAnchor(id)}`);
        },
    );
});
