import { type ReactNode } from 'react';

import { FILTER_ROW_CLASS } from '~/components/ui/filter-control';
import { cn } from '~/lib/utilities';

export function FilterToolbar({
    children,
    className,
    label,
}: {
    readonly children: ReactNode;
    readonly className?: string;
    readonly label: string;
}) {
    return (
        <div
            aria-label={label}
            className={cn(
                'app-filter-toolbar',
                FILTER_ROW_CLASS,
                'max-md:*:data-clear-filters:min-w-10 max-md:*:data-clear-filters:flex-none max-md:*:data-clear-filters:justify-center max-md:[&>[data-clear-filters]>span]:sr-only',
                'md:w-auto max-md:[&>div:has(input[type=search])]:w-full max-md:[&>div:has(input[type=search])]:max-w-none',
                className,
            )}
            role="group"
        >
            {children}
        </div>
    );
}
