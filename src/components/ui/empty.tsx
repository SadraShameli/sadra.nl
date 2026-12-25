import type * as React from 'react';

import { Slot } from '@radix-ui/react-slot';

import { cn } from '~/lib/utilities';

function Empty({ className, ...properties }: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'flex min-w-0 flex-1 animate-in flex-col items-center justify-center gap-3 rounded-lg text-center text-balance duration-300 fade-in-0',
                className,
            )}
            data-slot="empty"
            {...properties}
        />
    );
}

function EmptyContent({
    className,
    ...properties
}: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'flex w-full max-w-sm min-w-0 flex-col items-center gap-2 **:data-[slot=button]:h-9 max-md:**:data-[slot=button]:h-10',
                className,
            )}
            data-slot="empty-content"
            {...properties}
        />
    );
}

function EmptyDescription({
    className,
    ...properties
}: React.ComponentProps<'p'>) {
    return (
        <p
            className={cn(
                'm-0 max-w-sm text-sm text-muted-foreground',
                className,
            )}
            data-slot="empty-description"
            {...properties}
        />
    );
}

function EmptyHeader({
    className,
    ...properties
}: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'flex max-w-sm flex-col items-center gap-1 text-center',
                className,
            )}
            data-slot="empty-header"
            {...properties}
        />
    );
}

function EmptyMedia({
    asChild = false,
    className,
    variant = 'default',
    ...properties
}: React.ComponentProps<'div'> & {
    asChild?: boolean;
    variant?: 'default' | 'icon';
}) {
    const Comp = asChild ? Slot : 'div';
    return (
        <Comp
            className={cn(
                'mb-1.5 flex shrink-0 items-center justify-center',
                variant === 'icon' &&
                    "size-9 rounded-full bg-surface-high text-ink-muted [&_svg:not([class*='size-'])]:size-4.5",
                className,
            )}
            data-slot="empty-icon"
            data-variant={variant}
            {...properties}
        />
    );
}

function EmptyTitle({ className, ...properties }: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn('text-sm font-medium text-foreground', className)}
            data-slot="empty-title"
            {...properties}
        />
    );
}

export {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
};
