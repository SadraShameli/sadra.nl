'use client';

import type * as React from 'react';

import { Input } from '~/components/ui/input';
import { cn } from '~/lib/utilities';

function InputGroup({ className, ...properties }: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'group/input-group relative flex h-10 w-full min-w-0 items-center rounded-md border border-line-hover transition-[color,box-shadow] outline-none md:h-9',
                'has-[[data-slot=input-group-control]:focus-visible]:outline-2 has-[[data-slot=input-group-control]:focus-visible]:outline-offset-1 has-[[data-slot=input-group-control]:focus-visible]:outline-ring has-[[data-slot=input-group-control]:focus-visible]:outline-solid',
                className,
            )}
            data-slot="input-group"
            role="group"
            {...properties}
        />
    );
}

function InputGroupAddon({
    className,
    ...properties
}: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'pointer-events-none order-first flex items-center pl-3 text-muted-foreground select-none [&>svg]:size-4',
                className,
            )}
            data-slot="input-group-addon"
            {...properties}
        />
    );
}

function InputGroupInput({
    className,
    ...properties
}: React.ComponentProps<'input'>) {
    return (
        <Input
            className={cn(
                'h-full flex-1 rounded-none md:h-full border-0 bg-transparent pl-2 shadow-none focus-visible:ring-0 dark:bg-transparent',
                className,
            )}
            data-slot="input-group-control"
            {...properties}
        />
    );
}

export { InputGroup, InputGroupAddon, InputGroupInput };
