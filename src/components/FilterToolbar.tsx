import { type ReactNode } from 'react';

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
                'flex flex-wrap items-center gap-2 max-md:[&>button]:w-[calc(50%-0.25rem)] max-md:[&>button]:max-w-none max-md:[&>button]:justify-between max-md:[&>button:only-child]:w-full max-md:[&>div:has(input[type=search])]:w-full max-md:[&>div:has(input[type=search])]:max-w-none',
                className,
            )}
            role="group"
        >
            {children}
        </div>
    );
}
