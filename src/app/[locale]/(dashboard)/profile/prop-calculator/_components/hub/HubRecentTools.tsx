'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import {
    readRecentTools,
    recentToolLinks,
    recordToolVisit,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/hub/recentTools';
import { hubCardHref } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/HubToolCards';
import { readLastToolQuery } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/lastToolQuery';
import { type ToolCatalogEntry } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { Link, usePathname } from '~/lib/i18n/navigation';

interface RecentToolsState {
    lastQuery: null | string;
    tools: readonly ToolCatalogEntry[];
}

export function HubRecentTools() {
    const hub = useTranslations('propToolPages.hub');
    const t = useTranslations('navigation');
    const [recent, setRecent] = useState<null | RecentToolsState>(null);

    useEffect(() => {
        setRecent({
            lastQuery: readLastToolQuery(),
            tools: recentToolLinks(readRecentTools()),
        });
    }, []);

    if (recent === null || recent.tools.length === 0) return null;
    return (
        <nav
            aria-labelledby="hub-recent-tools"
            className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm"
        >
            <span className="text-ink-muted" id="hub-recent-tools">
                {hub('recent.title')}
            </span>
            {recent.tools.map((entry) => (
                <Link
                    className="app-prop-calculator__recent-tool py-2 text-ink underline-offset-4 hover:underline"
                    href={hubCardHref(entry, recent.lastQuery ?? undefined)}
                    key={entry.id}
                    prefetch={false}
                >
                    {t(entry.labelKey)}
                </Link>
            ))}
        </nav>
    );
}

export function RecentToolRecorder() {
    const pathname = usePathname();

    useEffect(() => {
        recordToolVisit(pathname);
    }, [pathname]);

    return null;
}
