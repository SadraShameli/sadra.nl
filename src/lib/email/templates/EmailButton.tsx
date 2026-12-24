import type { ReactNode } from 'react';

import { Button } from 'react-email';

import { cn } from '~/lib/utilities';

export function EmailButton({
    children,
    href,
    isDestructive = false,
}: {
    readonly children: ReactNode;
    readonly href: string;
    readonly isDestructive?: boolean;
}) {
    return (
        <Button
            className={cn(
                'block rounded-full px-6 py-3 text-center text-sm font-semibold text-on-camel no-underline',
                isDestructive ? 'bg-danger' : 'bg-camel',
            )}
            href={href}
        >
            {children}
        </Button>
    );
}
