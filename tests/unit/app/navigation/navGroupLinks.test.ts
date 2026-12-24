import { expect, it } from 'vitest';

import {
    NAV_ITEMS,
    NavItemKind,
    RESUME_NAV_GROUP,
} from '~/app/[locale]/(app)/_components/navigation/siteNavigation';

it('never repeats the page of a menu heading as a link below it', () => {
    const groups = NAV_ITEMS.flatMap((item) =>
        item.kind === NavItemKind.Groups ? item.groups : [],
    );
    for (const { href, links } of [...groups, RESUME_NAV_GROUP]) {
        if (href === undefined) continue;
        expect(links.map((link) => link.href)).not.toContainEqual(href);
    }
});
