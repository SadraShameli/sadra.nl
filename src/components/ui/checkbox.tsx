'use client';

import type * as React from 'react';

import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { CheckIcon, MinusIcon } from 'lucide-react';

import { cn } from '~/lib/utilities';

function Checkbox({
    className,
    ...properties
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
    return (
        <CheckboxPrimitive.Root
            className={cn(
                'peer group/checkbox size-4 shrink-0 rounded-[4px] border border-muted-foreground/60 align-middle shadow-xs transition-shadow outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground dark:bg-ground dark:aria-invalid:ring-destructive/40 dark:data-[state=checked]:bg-primary dark:data-[state=indeterminate]:bg-primary',
                className,
            )}
            data-slot="checkbox"
            {...properties}
        >
            <CheckboxPrimitive.Indicator
                className="grid place-content-center text-current transition-none"
                data-slot="checkbox-indicator"
            >
                <CheckIcon className="size-3.5 group-data-[state=indeterminate]/checkbox:hidden" />
                <MinusIcon className="hidden size-3.5 group-data-[state=indeterminate]/checkbox:block" />
            </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>
    );
}

export { Checkbox };
