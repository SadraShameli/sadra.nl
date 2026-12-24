'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import {
    readRecentTools,
    recentToolLinks,
    recordToolVisit,
} from '~/app/[locale]/(dashboard)/prop-calculator/_components/hub/recentTools';
import { hubCardHref } from '~/app/[locale]/(dashboard)/prop-calculator/_components/HubToolCards';
import { readLastToolQuery } from '~/app/[locale]/(dashboard)/prop-calculator/_components/lastToolQuery';
import { type ToolCatalogEntry } from '~/app/[locale]/(dashboard)/prop-calculator/_components/toolCatalog';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { Skeleton } from '~/components/ui/skeleton';
import { Link, usePathname } from '~/lib/i18n/navigation';
import { cn } from '~/lib/utilities';

interface RecentToolsState {
    lastQuery: null | string;
    tools: readonly ToolCatalogEntry[];
}

const RECENT_TOOL_PLACEHOLDERS = ['first', 'second', 'third'] as const;
const RECENT_ROW_HEIGHT_CLASS = 'min-h-9';
const RECENT_ROW_CLASS = cn('flex flex-wrap gap-2', RECENT_ROW_HEIGHT_CLASS);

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

    return (
        <section aria-labelledby="hub-recent-tools" className="mb-10">
            <ToolPanel
                contentClassName="gap-3"
                title={hub('recent.title')}
                titleId="hub-recent-tools"
            >
                {recent === null ? (
                    <div aria-hidden className={RECENT_ROW_CLASS}>
                        {RECENT_TOOL_PLACEHOLDERS.map((key) => (
                            <Skeleton
                                className="h-9 w-36 rounded-md"
                                key={key}
                            />
                        ))}
                    </div>
                ) : recent.tools.length === 0 ? (
                    <EmptyState
                        className={cn(RECENT_ROW_HEIGHT_CLASS, 'p-0 md:p-0')}
                        size={EmptyStateSize.Compact}
                        title={hub('recent.empty')}
                    />
                ) : (
                    <ul className={RECENT_ROW_CLASS}>
                        {recent.tools.map((entry) => {
                            const Icon = entry.icon;
                            return (
                                <li key={entry.id}>
                                    <Button asChild variant="outline">
                                        <Link
                                            className="app-prop-calculator__recent-tool"
                                            href={hubCardHref(
                                                entry,
                                                recent.lastQuery ?? undefined,
                                            )}
                                            prefetch={false}
                                        >
                                            <Icon
                                                aria-hidden
                                                className="text-primary"
                                            />
                                            {t(entry.labelKey)}
                                        </Link>
                                    </Button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </ToolPanel>
        </section>
    );
}

export function RecentToolRecorder() {
    const pathname = usePathname();

    useEffect(() => {
        recordToolVisit(pathname);
    }, [pathname]);

    return null;
}
