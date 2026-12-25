'use client';

import { Command as CommandPrimitive } from 'cmdk';
import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import * as React from 'react';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '~/components/ui/dialog';
import {
    MORE_BELOW_CLASS,
    useHasMoreBelow,
} from '~/components/useHasMoreBelow';
import { cn } from '~/lib/utilities';

const Command = React.forwardRef<
    React.ComponentRef<typeof CommandPrimitive>,
    React.ComponentPropsWithoutRef<typeof CommandPrimitive>
>(({ className, ...properties }, reference) => (
    <CommandPrimitive
        className={cn(
            'flex size-full flex-col overflow-hidden rounded-xl bg-card text-card-foreground',
            className,
        )}
        data-slot="command"
        ref={reference}
        {...properties}
    />
));
Command.displayName = CommandPrimitive.displayName;

const CommandDialog = ({
    children,
    className,
    description,
    filter,
    showCloseButton = true,
    title,
    ...properties
}: Pick<React.ComponentProps<typeof CommandPrimitive>, 'filter'> &
    React.ComponentProps<typeof Dialog> & {
        className?: string;
        description?: string;
        showCloseButton?: boolean;
        title?: string;
    }) => {
    const t = useTranslations('common.command');
    return (
        <Dialog {...properties}>
            <DialogContent
                className={cn(
                    'top-[12dvh] bottom-auto my-0 overflow-hidden p-0 [--dialog-gap:0px] [--dialog-pad:--spacing(4)]',
                    showCloseButton &&
                        '**:data-[slot=command-input-wrapper]:pr-11 **:data-[slot=dialog-close]:top-2 **:data-[slot=dialog-close]:right-2',
                    className,
                )}
                showCloseButton={showCloseButton}
            >
                <DialogTitle className="sr-only">
                    {title ?? t('title')}
                </DialogTitle>
                <DialogDescription className="sr-only">
                    {description ?? t('description')}
                </DialogDescription>
                <Command
                    className="**:data-[slot=command-input-wrapper]:h-12 **:data-[slot=command-list]:max-h-[min(28.75rem,60dvh)] [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-item]_svg]:size-4 **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-foreground **:[[cmdk-group]]:px-2 **:[[cmdk-input]]:h-12 **:[[cmdk-item]]:px-2 **:[[cmdk-item]]:py-2.5 **:[[cmdk-list]]:pb-1"
                    filter={filter}
                >
                    {children}
                </Command>
            </DialogContent>
        </Dialog>
    );
};

const CommandInput = React.forwardRef<
    React.ComponentRef<typeof CommandPrimitive.Input>,
    React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input>
>(({ className, ...properties }, reference) => (
    <div
        className="flex items-center border-b border-border/60 px-3"
        data-slot="command-input-wrapper"
    >
        <Search className="mr-2 size-4 shrink-0 text-muted-foreground" />
        <CommandPrimitive.Input
            className={cn(
                'flex h-11 w-full bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50',
                className,
            )}
            data-slot="command-input"
            ref={reference}
            {...properties}
        />
    </div>
));
CommandInput.displayName = CommandPrimitive.Input.displayName;

const CommandList = React.forwardRef<
    React.ComponentRef<typeof CommandPrimitive.List>,
    React.ComponentPropsWithoutRef<typeof CommandPrimitive.List>
>(({ className, ...properties }, reference) => {
    const list = React.useRef<null | React.ComponentRef<
        typeof CommandPrimitive.List
    >>(null);
    const hasMoreBelow = useHasMoreBelow(list);
    React.useImperativeHandle<
        null | React.ComponentRef<typeof CommandPrimitive.List>,
        null | React.ComponentRef<typeof CommandPrimitive.List>
    >(reference, () => list.current);
    return (
        <CommandPrimitive.List
            className={cn(
                'max-h-75 overflow-x-hidden overflow-y-auto',
                hasMoreBelow && MORE_BELOW_CLASS,
                className,
            )}
            data-slot="command-list"
            ref={list}
            {...properties}
        />
    );
});
CommandList.displayName = CommandPrimitive.List.displayName;

const CommandEmpty = React.forwardRef<
    React.ComponentRef<typeof CommandPrimitive.Empty>,
    React.ComponentPropsWithoutRef<typeof CommandPrimitive.Empty>
>((properties, reference) => (
    <CommandPrimitive.Empty
        className="py-6 text-center text-sm"
        data-slot="command-empty"
        ref={reference}
        {...properties}
    />
));
CommandEmpty.displayName = CommandPrimitive.Empty.displayName;

const CommandGroup = React.forwardRef<
    React.ComponentRef<typeof CommandPrimitive.Group>,
    React.ComponentPropsWithoutRef<typeof CommandPrimitive.Group>
>(({ className, ...properties }, reference) => (
    <CommandPrimitive.Group
        className={cn(
            'overflow-hidden p-1 text-foreground **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-foreground',
            className,
        )}
        data-slot="command-group"
        ref={reference}
        {...properties}
    />
));
CommandGroup.displayName = CommandPrimitive.Group.displayName;

const CommandSeparator = React.forwardRef<
    React.ComponentRef<typeof CommandPrimitive.Separator>,
    React.ComponentPropsWithoutRef<typeof CommandPrimitive.Separator>
>(({ className, ...properties }, reference) => (
    <CommandPrimitive.Separator
        className={cn('-mx-1 h-px bg-foreground/6', className)}
        data-slot="command-separator"
        ref={reference}
        {...properties}
    />
));
CommandSeparator.displayName = CommandPrimitive.Separator.displayName;

const CommandItem = React.forwardRef<
    React.ComponentRef<typeof CommandPrimitive.Item>,
    React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item>
>(({ className, ...properties }, reference) => (
    <CommandPrimitive.Item
        className={cn(
            "relative flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-foreground transition outline-none select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 data-[selected='true']:bg-accent data-[selected='true']:text-accent-foreground",
            className,
        )}
        data-slot="command-item"
        ref={reference}
        {...properties}
    />
));
CommandItem.displayName = CommandPrimitive.Item.displayName;

const CommandShortcut = ({
    className,
    ...properties
}: React.HTMLAttributes<HTMLSpanElement>) => {
    return (
        <span
            className={cn(
                'ml-auto text-xs tracking-widest text-muted-foreground',
                className,
            )}
            data-slot="command-shortcut"
            {...properties}
        />
    );
};
CommandShortcut.displayName = 'CommandShortcut';

export {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
    CommandShortcut,
};
