import type * as React from 'react';

import { type TitleTag } from '~/components/ui/title-tag';
import { cn } from '~/lib/utilities';

function Card({ className, ...properties }: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'flex flex-col gap-(--card-gutter) rounded-xl border bg-card py-(--card-gutter) text-card-foreground shadow-sm',
                className,
            )}
            data-slot="card"
            {...properties}
        />
    );
}

function CardAction({ className, ...properties }: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'col-start-2 row-span-2 row-start-1 self-start justify-self-end',
                className,
            )}
            data-slot="card-action"
            {...properties}
        />
    );
}

function CardContent({
    className,
    ...properties
}: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn('px-(--card-gutter)', className)}
            data-slot="card-content"
            {...properties}
        />
    );
}

function CardDescription({
    className,
    ...properties
}: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn('text-sm text-muted-foreground', className)}
            data-slot="card-description"
            {...properties}
        />
    );
}

function CardFooter({ className, ...properties }: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'flex items-center px-(--card-gutter) [.border-t]:pt-(--card-gutter)',
                className,
            )}
            data-slot="card-footer"
            {...properties}
        />
    );
}

function CardHeader({ className, ...properties }: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                '@container/card-header flex auto-rows-min grid-rows-[auto_auto] flex-wrap items-center justify-between gap-3 px-(--card-gutter) has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-(--card-gutter)',
                className,
            )}
            data-slot="card-header"
            {...properties}
        />
    );
}

function CardTitle({
    as: Tag = 'div',
    className,
    ...properties
}: React.HTMLAttributes<HTMLElement> & { readonly as?: TitleTag }) {
    return (
        <Tag
            className={cn('leading-none font-semibold', className)}
            data-slot="card-title"
            {...properties}
        />
    );
}

export {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
};
