import { type RouteSubnavItem } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import {
    subnavGroup,
    type SubnavPage,
} from '~/app/[locale]/(app)/_components/routeSubnavLinks';

import { withPageStateBlobsOnly } from './pageQuery';
import {
    LINKED_TOOL_CATALOG,
    pageStateBlobsOf,
    type ToolCatalogEntry,
    type ToolGroupTools,
    toolsByGroup,
} from './toolCatalog';

export function toolNavItems(query: string): readonly RouteSubnavItem[] {
    return toolsByGroup(LINKED_TOOL_CATALOG).map((group) =>
        toolGroupNavItem(group, query),
    );
}

export function toolNavPage(
    entry: ToolCatalogEntry,
    query: string,
): SubnavPage {
    return {
        carriesQuery: entry.usesCalculatorInputs,
        href: entry.route,
        labelKey: entry.labelKey,
        prefetch: false,
        query: withPageStateBlobsOnly(query, pageStateBlobsOf(entry.id)),
    };
}

function toolGroupNavItem(
    { labelKey, tools }: ToolGroupTools,
    query: string,
): RouteSubnavItem {
    const [first, ...rest] = tools;
    const firstPage = toolNavPage(first, query);
    return rest.length === 0
        ? firstPage
        : subnavGroup(labelKey, [
              firstPage,
              ...rest.map((entry) => toolNavPage(entry, query)),
          ]);
}
