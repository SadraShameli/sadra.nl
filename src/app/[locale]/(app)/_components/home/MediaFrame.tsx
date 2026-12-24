import { type ReactNode } from 'react';

import { cn } from '~/lib/utilities';

export function MediaFrame({
    children,
    className,
}: {
    readonly children: ReactNode;
    readonly className?: string;
}) {
    return (
        <figure
            className={cn(
                'app-home__media',
                'relative m-0 flex aspect-16/11 items-center justify-center overflow-hidden rounded-lg border border-line hatch',
                className,
            )}
        >
            {children}
        </figure>
    );
}
