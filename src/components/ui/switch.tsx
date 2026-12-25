'use client';

import type * as React from 'react';

import * as SwitchPrimitive from '@radix-ui/react-switch';

import { cn } from '~/lib/utilities';

function Switch({
    className,
    size = 'default',
    ...properties
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
    size?: 'default' | 'sm';
}) {
    return (
        <SwitchPrimitive.Root
            className={cn(
                'peer group/switch inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-[size=default]:h-6 data-[size=default]:w-11 data-[size=default]:border-2 data-[size=sm]:h-3.5 data-[size=sm]:w-6 data-[state=checked]:bg-primary data-[state=unchecked]:bg-muted-foreground/60 dark:data-[state=unchecked]:bg-muted-foreground/35',
                className,
            )}
            data-size={size}
            data-slot="switch"
            {...properties}
        >
            <SwitchPrimitive.Thumb
                className={cn(
                    'pointer-events-none block rounded-full bg-background ring-0 transition-transform group-data-[size=default]/switch:size-5 group-data-[size=sm]/switch:size-3 data-[state=checked]:translate-x-[calc(100%-2px)] group-data-[size=default]/switch:data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0 dark:data-[state=checked]:bg-primary-foreground dark:data-[state=unchecked]:bg-muted-foreground',
                )}
                data-slot="switch-thumb"
            />
        </SwitchPrimitive.Root>
    );
}

export { Switch };
