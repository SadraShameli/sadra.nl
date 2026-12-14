'use client';

import type * as React from 'react';

import * as AvatarPrimitive from '@radix-ui/react-avatar';

import { cn } from '~/lib/utilities';

function Avatar({
    className,
    size = 'default',
    ...properties
}: React.ComponentProps<typeof AvatarPrimitive.Root> & {
    size?: 'default' | 'lg' | 'sm';
}) {
    return (
        <AvatarPrimitive.Root
            className={cn(
                'group/avatar relative flex size-8 shrink-0 overflow-hidden rounded-full select-none data-[size=lg]:size-10 data-[size=sm]:size-6',
                className,
            )}
            data-size={size}
            data-slot="avatar"
            {...properties}
        />
    );
}

function AvatarBadge({
    className,
    ...properties
}: React.ComponentProps<'span'>) {
    return (
        <span
            className={cn(
                'absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background select-none',
                'group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden',
                'group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2',
                'group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2',
                className,
            )}
            data-slot="avatar-badge"
            {...properties}
        />
    );
}

function AvatarFallback({
    className,
    ...properties
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
    return (
        <AvatarPrimitive.Fallback
            className={cn(
                'flex size-full items-center justify-center rounded-full bg-muted text-sm text-muted-foreground group-data-[size=sm]/avatar:text-xs',
                className,
            )}
            data-slot="avatar-fallback"
            {...properties}
        />
    );
}

function AvatarGroup({
    className,
    ...properties
}: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background',
                className,
            )}
            data-slot="avatar-group"
            {...properties}
        />
    );
}

function AvatarGroupCount({
    className,
    ...properties
}: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm text-muted-foreground ring-2 ring-background group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=sm]/avatar-group:size-6 [&>svg]:size-4 group-has-data-[size=lg]/avatar-group:[&>svg]:size-5 group-has-data-[size=sm]/avatar-group:[&>svg]:size-3',
                className,
            )}
            data-slot="avatar-group-count"
            {...properties}
        />
    );
}

function AvatarImage({
    className,
    ...properties
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
    return (
        <AvatarPrimitive.Image
            className={cn('aspect-square size-full', className)}
            data-slot="avatar-image"
            {...properties}
        />
    );
}

export {
    Avatar,
    AvatarBadge,
    AvatarFallback,
    AvatarGroup,
    AvatarGroupCount,
    AvatarImage,
};
