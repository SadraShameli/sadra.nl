import 'server-only';
import { type Metadata } from 'next';

import { type AppRoute } from '~/lib/i18n/AppRoute';
import { serverText } from '~/lib/i18n/serverText';

import { dashboardLocation } from './navigationItems';

class UnlistedPageError extends Error {
    constructor(route: string) {
        super(`${route} is not in the menu of the dashboard`);
        this.name = 'UnlistedPageError';
    }
}

export async function findPageName(pathname: string): Promise<null | string> {
    const location = dashboardLocation(pathname);
    if (location === null) return null;
    const items = await serverText('profile.navigation.items');
    const pages = await serverText('navigation');
    return location.page === null
        ? items.t(location.item.label)
        : pages.t(location.page.labelKey);
}

export async function pageMetadata(
    route: AppRoute,
    description?: string,
): Promise<Metadata> {
    return { description, title: await readPageName(route) };
}

export async function readPageName(route: AppRoute): Promise<string> {
    const name = await findPageName(route);
    if (name === null) throw new UnlistedPageError(route);
    return name;
}
