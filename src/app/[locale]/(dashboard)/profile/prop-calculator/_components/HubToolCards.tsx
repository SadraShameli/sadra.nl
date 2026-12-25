'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { subnavHref } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import { ToolPanel } from '~/components/ToolPanel';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import { Link } from '~/lib/i18n/navigation';

import { readLastToolQuery } from './lastToolQuery';
import {
    LINKED_TOOL_CATALOG,
    type ToolCatalogEntry,
    toolsByGroup,
} from './toolCatalog';
import { toolNavPage } from './toolNavItems';

export function hubCardHref(entry: ToolCatalogEntry, query = ''): AppRoute {
    return subnavHref(toolNavPage(entry, query), '');
}

export function HubToolCards() {
    const t = useTranslations('navigation');
    const pagesT = useTranslations('propToolPages');
    const [lastQuery, setLastQuery] = useState<null | string>(null);

    useEffect(() => {
        setLastQuery(readLastToolQuery());
    }, []);

    const groups = toolsByGroup(LINKED_TOOL_CATALOG);

    return groups.map(({ group, labelKey, tools }) => (
        <ToolPanel key={group} title={t(labelKey)}>
            <ul className="-mx-2 -my-1 grid list-none gap-x-6 gap-y-1 p-0 md:grid-cols-2">
                {tools.map((entry) => {
                    const Icon = entry.icon;
                    return (
                        <li key={entry.id}>
                            <Link
                                className="app-prop-calculator__hub-tool hover:bg-surface-muted flex h-full items-start gap-3 rounded-lg p-2 transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                href={hubCardHref(
                                    entry,
                                    lastQuery ?? undefined,
                                )}
                                prefetch={false}
                            >
                                <Icon
                                    aria-hidden
                                    className="mt-0.5 size-4 shrink-0 text-ink"
                                />
                                <span className="flex min-w-0 flex-col">
                                    <span className="font-medium text-ink">
                                        {t(entry.labelKey)}
                                    </span>
                                    <span className="text-balance text-ink-muted">
                                        {pagesT(`toolBlurbs.${entry.id}`)}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </ToolPanel>
    ));
}
