import type * as React from 'react';

import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '~/lib/utilities';

const buttonVariants = cva(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
    {
        defaultVariants: {
            size: 'default',
            variant: 'default',
        },
        variants: {
            size: {
                default: 'h-9 px-4 py-2 has-[>svg]:px-3',
                icon: 'size-9',
                'icon-lg': 'size-10',
                'icon-sm': 'size-8',
                'icon-tap': "size-11 [&_svg:not([class*='size-'])]:size-4.5",
                'icon-xs': "size-6 [&_svg:not([class*='size-'])]:size-3",
                lg: 'h-10 rounded-full px-6 has-[>svg]:px-4',
                sm: 'h-8 rounded-full gap-1.5 px-3 has-[>svg]:px-2.5',
                xs: "h-6 gap-1 px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
            },
            variant: {
                capsule: 'text-ink-nav hover:bg-surface-high hover:text-ink',
                default:
                    'bg-primary text-primary-foreground hover:bg-primary/90',
                destructive:
                    'border border-destructive bg-transparent text-destructive hover:bg-destructive hover:text-destructive-foreground focus-visible:ring-destructive/20',
                ghost: 'hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50',
                glass: 'border glass text-ink hover:border-line-hover hover:text-camel',
                link: 'text-primary underline-offset-4 hover:underline',
                outline:
                    'border border-line-strong bg-surface text-ink shadow-xs hover:bg-surface-high',
                secondary:
                    'bg-secondary text-secondary-foreground hover:bg-secondary/80',
            },
        },
    },
);

function Button({
    asChild = false,
    className,
    size = 'default',
    variant = 'default',
    ...properties
}: React.ComponentProps<'button'> &
    VariantProps<typeof buttonVariants> & {
        asChild?: boolean;
    }) {
    const Comp = asChild ? Slot : 'button';

    return (
        <Comp
            className={cn(buttonVariants({ className, size, variant }))}
            data-size={size}
            data-slot="button"
            data-variant={variant}
            {...properties}
        />
    );
}

export { Button, buttonVariants };
