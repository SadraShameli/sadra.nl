'use client';

import type * as React from 'react';

import * as ProgressPrimitive from '@radix-ui/react-progress';

import { cn } from '~/lib/utilities';

function Progress({
    className,
    value,
    ...properties
}: React.ComponentProps<typeof ProgressPrimitive.Root>) {
    return (
        <ProgressPrimitive.Root
            className={cn(
                'relative h-1.5 w-full overflow-hidden rounded-full bg-secondary',
                className,
            )}
            data-slot="progress"
            value={value}
            {...properties}
        >
            <ProgressPrimitive.Indicator
                className="size-full flex-1 bg-primary transition-all"
                data-slot="progress-indicator"
                style={{ transform: `translateX(-${100 - (value ?? 0)}%)` }}
            />
        </ProgressPrimitive.Root>
    );
}

export { Progress };
