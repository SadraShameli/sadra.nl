'use client';

import * as TogglePrimitive from '@radix-ui/react-toggle';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '~/lib/utilities';

const toggleVariants = cva(
    'inline-flex items-center justify-center rounded-full text-sm font-medium ring-offset-background transition-[color,box-shadow] whitespace-nowrap aria-invalid:border-destructive aria-invalid:ring-destructive/20 hover:bg-muted hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 gap-2',
    {
        defaultVariants: {
            size: 'default',
            variant: 'default',
        },
        variants: {
            size: {
                default: 'h-10 px-3 min-w-10',
                lg: 'h-11 px-5 min-w-11',
                sm: 'h-9 px-2.5 min-w-9',
            },
            variant: {
                bare: 'bg-transparent',
                default: 'bg-transparent data-[state=on]:selected-option',
                outline:
                    'border border-input bg-transparent hover:bg-accent hover:text-accent-foreground data-[state=on]:selected-option',
            },
        },
    },
);

const Toggle = React.forwardRef<
    React.ComponentRef<typeof TogglePrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root> &
        VariantProps<typeof toggleVariants>
>(({ className, size, variant, ...properties }, reference) => (
    <TogglePrimitive.Root
        className={cn(toggleVariants({ className, size, variant }))}
        data-slot="toggle"
        ref={reference}
        {...properties}
    />
));

Toggle.displayName = TogglePrimitive.Root.displayName;

export { Toggle, toggleVariants };
