import type * as React from 'react';

import * as TagsInputPrimitive from '@diceui/tags-input';
import { X } from 'lucide-react';

import { cn } from '~/lib/utilities';

function TagsInput({
    className,
    ...props
}: React.ComponentProps<typeof TagsInputPrimitive.Root>) {
    return (
        <TagsInputPrimitive.Root
            className={cn('flex w-95 flex-col gap-3', className)}
            data-slot="tags-input"
            {...props}
        />
    );
}

function TagsInputClear({
    ...props
}: React.ComponentProps<typeof TagsInputPrimitive.Clear>) {
    return <TagsInputPrimitive.Clear data-slot="tags-input-clear" {...props} />;
}

function TagsInputInput({
    className,
    ...props
}: React.ComponentProps<typeof TagsInputPrimitive.Input>) {
    return (
        <TagsInputPrimitive.Input
            className={cn(
                'h-6.5 min-w-48 flex-1 bg-transparent px-2 outline-hidden placeholder:text-muted-foreground/90 disabled:cursor-not-allowed disabled:opacity-50 dark:placeholder:text-muted-foreground/60',
                className,
            )}
            data-slot="tags-input-input"
            {...props}
        />
    );
}

function TagsInputItem({
    children,
    className,
    ...props
}: React.ComponentProps<typeof TagsInputPrimitive.Item>) {
    return (
        <TagsInputPrimitive.Item
            className={cn(
                'inline-flex h-6.5 max-w-[calc(100%-8px)] items-center gap-1.5 rounded-md border bg-transparent px-2.5 text-sm focus:outline-hidden data-disabled:cursor-not-allowed data-disabled:opacity-50 data-editable:select-none data-editing:bg-transparent data-editing:ring-1 data-editing:ring-ring [&:not([data-editing])]:pr-1.5 [&[data-highlighted]:not([data-editing])]:bg-accent [&[data-highlighted]:not([data-editing])]:text-accent-foreground',
                className,
            )}
            data-slot="tags-input-item"
            {...props}
        >
            <TagsInputPrimitive.ItemText className="truncate">
                {children}
            </TagsInputPrimitive.ItemText>
            <TagsInputPrimitive.ItemDelete className="size-4 shrink-0 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100">
                <X className="size-3.5" />
            </TagsInputPrimitive.ItemDelete>
        </TagsInputPrimitive.Item>
    );
}

function TagsInputLabel({
    className,
    ...props
}: React.ComponentProps<typeof TagsInputPrimitive.Label>) {
    return (
        <TagsInputPrimitive.Label
            className={cn(
                'text-sm/snug font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                className,
            )}
            data-slot="tags-input-label"
            {...props}
        />
    );
}

function TagsInputList({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'flex min-h-10 w-full flex-wrap items-center gap-1 rounded-md border border-line-hover bg-background p-1 text-base transition-[color,box-shadow] has-[[data-slot=tags-input-input]:focus-visible]:outline-2 has-[[data-slot=tags-input-input]:focus-visible]:outline-offset-1 has-[[data-slot=tags-input-input]:focus-visible]:outline-ring has-[[data-slot=tags-input-input]:focus-visible]:outline-solid disabled:cursor-not-allowed disabled:opacity-50 has-aria-invalid:border-destructive has-aria-invalid:ring-destructive/20 md:min-h-9 md:text-sm dark:border-line-hover dark:bg-ground dark:has-aria-invalid:ring-destructive/40',
                className,
            )}
            data-slot="tags-input-list"
            {...props}
        />
    );
}

export {
    TagsInput,
    TagsInputClear,
    TagsInputInput,
    TagsInputItem,
    TagsInputLabel,
    TagsInputList,
};
