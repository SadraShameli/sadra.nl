import { type ReactNode } from 'react';

import { SkeletonText } from '~/components/ui/skeleton';

const PENDING_ROWS = 4;

export function OverviewRows({ children }: { readonly children: ReactNode }) {
    return (
        <div className="-my-2 flex flex-col [&>*:first-child]:before:hidden">
            {children}
        </div>
    );
}

export function PendingOverviewRows() {
    return (
        <OverviewRows>
            {Array.from({ length: PENDING_ROWS }, (_, index) => (
                <div
                    className="relative flex min-h-14.25 items-center gap-3 before:absolute before:inset-x-0 before:top-0 before:border-t before:border-line-faint"
                    key={index}
                >
                    <span className="size-8 shrink-0 rounded-full bg-surface-high" />
                    <span className="flex min-w-0 flex-1 flex-col text-sm">
                        <SkeletonText className="my-1 w-40" />
                        <SkeletonText className="my-1 w-28" />
                    </span>
                    <SkeletonText className="w-12" />
                </div>
            ))}
        </OverviewRows>
    );
}
