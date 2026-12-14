'use client';

import type * as React from 'react';

import * as SeparatorPrimitive from '@radix-ui/react-separator';

import { cn } from '~/lib/utilities';

function Separator({
    className,
    decorative = true,
    orientation = 'horizontal',
    ...properties
}: React.ComponentProps<typeof SeparatorPrimitive.Root>) {
    return (
        <SeparatorPrimitive.Root
            className={cn(
                'shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px',
                className,
            )}
            data-slot="separator"
            decorative={decorative}
            orientation={orientation}
            {...properties}
        />
    );
}

export { Separator };
