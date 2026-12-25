'use client';

import type * as React from 'react';

import * as PopoverPrimitive from '@radix-ui/react-popover';

import { useDoesMediaMatch } from '~/components/useDoesMediaMatch';
import { cn } from '~/lib/utilities';

const WIDE_SCREEN = '(width >= 48rem)';
const WIDE_GUTTER_PX = 24;
const NARROW_GUTTER_PX = 16;

export const CALENDAR_POPOVER_CLASS =
    'max-h-(--radix-popover-content-available-height) w-auto max-w-(--radix-popover-content-available-width) overflow-y-auto p-0';

function Popover({
    ...properties
}: React.ComponentProps<typeof PopoverPrimitive.Root>) {
    return <PopoverPrimitive.Root data-slot="popover" {...properties} />;
}

function PopoverAnchor({
    ...properties
}: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
    return (
        <PopoverPrimitive.Anchor data-slot="popover-anchor" {...properties} />
    );
}

function PopoverContent({
    align = 'center',
    className,
    collisionPadding,
    sideOffset = 4,
    ...properties
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
    const pageGutter = useDoesMediaMatch(WIDE_SCREEN)
        ? WIDE_GUTTER_PX
        : NARROW_GUTTER_PX;
    return (
        <PopoverPrimitive.Portal>
            <PopoverPrimitive.Content
                align={align}
                className={cn(
                    'z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-hidden data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
                    className,
                )}
                collisionPadding={collisionPadding ?? pageGutter}
                data-slot="popover-content"
                sideOffset={sideOffset}
                {...properties}
            />
        </PopoverPrimitive.Portal>
    );
}

function PopoverDescription({
    className,
    ...properties
}: React.ComponentProps<'p'>) {
    return (
        <p
            className={cn('text-muted-foreground', className)}
            data-slot="popover-description"
            {...properties}
        />
    );
}

function PopoverHeader({
    className,
    ...properties
}: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn('flex flex-col gap-1 text-sm', className)}
            data-slot="popover-header"
            {...properties}
        />
    );
}

function PopoverTitle({
    children,
    className,
    ...properties
}: React.ComponentProps<'h2'>) {
    return (
        <h2
            className={cn('font-medium', className)}
            data-slot="popover-title"
            {...properties}
        >
            {children}
        </h2>
    );
}

function PopoverTrigger({
    ...properties
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
    return (
        <PopoverPrimitive.Trigger data-slot="popover-trigger" {...properties} />
    );
}

export {
    Popover,
    PopoverAnchor,
    PopoverContent,
    PopoverDescription,
    PopoverHeader,
    PopoverTitle,
    PopoverTrigger,
};
