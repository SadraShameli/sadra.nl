import { type RouteSubnavItem } from '~/app/[locale]/(app)/_components/RouteSubnav';
import {
    activeSubnavHref,
    subnavLinkAttributes,
    type SubnavPage,
} from '~/app/[locale]/(app)/_components/routeSubnavLinks';

import { navigationLabel } from './navigationLabel';

export function currentSubnavLabels(
    pathname: string,
    items: readonly RouteSubnavItem[],
): string[] {
    const active = activeSubnavHref(pathname, items);
    return items
        .filter(
            (item) =>
                subnavLinkAttributes(item, active)['aria-current'] === 'page',
        )
        .map((item) => navigationLabel(item.labelKey));
}

export function subnavPages(items: readonly RouteSubnavItem[]): SubnavPage[] {
    return items.flatMap(
        (item) => item.pages ?? { href: item.href, labelKey: item.labelKey },
    );
}
