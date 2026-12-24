'use client';

import { InputsBesideResults } from '~/components/InputsBesideResults';
import { PageHeaderSkeleton } from '~/components/PageSkeleton';
import { Skeleton } from '~/components/ui/skeleton';
import { usePathname } from '~/lib/i18n/navigation';

import { PanelSkeleton, PanelSkeletonSize } from './PanelSkeleton';
import { toolForPathname } from './toolCatalog';
import { ToolEntryHeader } from './ToolPageHeading';

export function ToolsPageSkeleton() {
    const entry = toolForPathname(usePathname());
    return (
        <div aria-busy="true" className="app-prop-calculator">
            {entry === null ? (
                <PageHeaderSkeleton />
            ) : (
                <ToolEntryHeader
                    actions={
                        entry.sharesState ? (
                            <Skeleton className="h-9 w-40 shrink-0" />
                        ) : undefined
                    }
                    entry={entry}
                />
            )}
            <div className="mb-10 flex flex-col gap-6">
                <PanelSkeleton size={PanelSkeletonSize.Bar} />
                <InputsBesideResults
                    inputs={<PanelSkeleton />}
                    results={<PanelSkeleton size={PanelSkeletonSize.Aside} />}
                />
            </div>
        </div>
    );
}
