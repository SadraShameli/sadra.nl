import {
    type RouteSubnavItem,
    type SubnavPage,
} from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import { dashboardLocation } from '~/app/[locale]/(dashboard)/_components/navigationItems';

import { navigationLabel } from './navigationLabel';

export function currentSubnavLabels(pathname: string): string[] {
    const page = dashboardLocation(pathname)?.page ?? null;
    return page === null ? [] : [navigationLabel(page.labelKey)];
}

export function subnavPages(items: readonly RouteSubnavItem[]): SubnavPage[] {
    return items.flatMap(
        (item) => item.pages ?? { href: item.href, labelKey: item.labelKey },
    );
}
