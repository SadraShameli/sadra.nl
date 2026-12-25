import { type AppRoute } from '~/lib/i18n/AppRoute';
import { type MessageKey } from '~/lib/i18n/Translator';
import { sameOriginRoute } from '~/lib/site/routes';

export enum SubnavMatch {
    Exact = 'exact',
    Prefix = 'prefix',
}

export type NavigationKey = MessageKey<'navigation'>;

export interface RouteSubnavItem extends SubnavLink {
    labelKey: NavigationKey;
}

export interface SubnavLink {
    carriesQuery?: boolean;
    href: string;
    match?: SubnavMatch;
    pages?: SubnavPages;
    prefetch?: boolean;
    query?: string;
}

export interface SubnavPage {
    readonly carriesQuery?: boolean;
    readonly href: string;
    readonly labelKey: NavigationKey;
    readonly prefetch?: boolean;
    readonly query?: string;
}

export type SubnavPages = readonly [SubnavPage, ...SubnavPage[]];

export function subnavGroup(
    labelKey: NavigationKey,
    pages: SubnavPages,
): SubnavLink & { readonly labelKey: NavigationKey } {
    return { ...pages[0], labelKey, pages };
}

export function subnavHref(item: SubnavLink, query: string): AppRoute {
    const itemQuery = item.query ?? query;
    const bare = itemQuery.startsWith('?') ? itemQuery.slice(1) : itemQuery;
    return sameOriginRoute(item.href, item.carriesQuery === true ? bare : '');
}
