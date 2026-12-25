'use client';

import * as SelectPrimitive from '@radix-ui/react-select';
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import * as React from 'react';

import { FIELD_SURFACE_CLASS } from '~/components/ui/field-surface';
import { cn } from '~/lib/utilities';

type ListAlign = 'end' | 'start';

const PressedTriggerContext =
    React.createContext<null | React.RefObject<HTMLButtonElement | null>>(null);

const ListAlignContext = React.createContext<
    readonly [ListAlign, (align: ListAlign) => void]
>(['start', () => undefined]);

const LIST_SCREEN_MARGIN = { bottom: 16, left: 16, right: 16, top: 72 };

function listAlignOf(trigger: HTMLElement): ListAlign {
    const { left, width } = trigger.getBoundingClientRect();
    return left + width / 2 > window.innerWidth / 2 ? 'end' : 'start';
}

function Select({
    ...properties
}: React.ComponentProps<typeof SelectPrimitive.Root>) {
    const pressedTrigger = React.useRef<HTMLButtonElement>(null);
    const listAlign = React.useState<ListAlign>('start');
    return (
        <PressedTriggerContext value={pressedTrigger}>
            <ListAlignContext value={listAlign}>
                <SelectPrimitive.Root data-slot="select" {...properties} />
            </ListAlignContext>
        </PressedTriggerContext>
    );
}

function SelectContent({
    align,
    children,
    className,
    collisionPadding = LIST_SCREEN_MARGIN,
    onCloseAutoFocus,
    onKeyDown,
    position = 'popper',
    ...properties
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
    const pressedTrigger = React.use(PressedTriggerContext);
    const [listAlign] = React.use(ListAlignContext);
    return (
        <SelectPrimitive.Portal>
            <SelectPrimitive.Content
                align={align ?? listAlign}
                className={cn(
                    'relative z-50 max-h-(--radix-select-content-available-height) max-w-[min(var(--radix-select-content-available-width),max(var(--radix-select-trigger-width),18rem))] min-w-32 md:max-w-[min(var(--radix-select-content-available-width),max(var(--radix-select-trigger-width),28rem))] origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border bg-popover text-popover-foreground shadow-md data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
                    position === 'popper' &&
                        'data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1',
                    className,
                )}
                collisionPadding={collisionPadding}
                data-slot="select-content"
                onCloseAutoFocus={(event) => {
                    onCloseAutoFocus?.(event);
                    const trigger = pressedTrigger?.current ?? null;
                    if (trigger === null || event.defaultPrevented) return;
                    event.preventDefault();
                    trigger.focus({ focusVisible: false, preventScroll: true });
                }}
                onKeyDown={(event) => {
                    onKeyDown?.(event);
                    if (pressedTrigger) pressedTrigger.current = null;
                }}
                position={position}
                {...properties}
            >
                <SelectScrollUpButton />
                <SelectPrimitive.Viewport
                    className={cn(
                        'p-1',
                        position === 'popper' &&
                            'h-(--radix-select-trigger-height) w-full min-w-[calc(var(--radix-select-trigger-width)-2px)] scroll-my-1',
                    )}
                >
                    {children}
                </SelectPrimitive.Viewport>
                <SelectScrollDownButton />
            </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
    );
}

function SelectGroup({
    ...properties
}: React.ComponentProps<typeof SelectPrimitive.Group>) {
    return <SelectPrimitive.Group data-slot="select-group" {...properties} />;
}

function SelectItem({
    children,
    className,
    ...properties
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
    return (
        <SelectPrimitive.Item
            className={cn(
                "relative flex w-full cursor-default items-center gap-2 rounded-sm py-2.5 pr-8 pl-2 text-base outline-hidden select-none focus:bg-accent focus:text-accent-foreground md:py-1.5 md:text-sm data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
                className,
            )}
            data-slot="select-item"
            {...properties}
        >
            <span
                className="absolute right-2 flex size-3.5 items-center justify-center"
                data-slot="select-item-indicator"
            >
                <SelectPrimitive.ItemIndicator>
                    <CheckIcon className="size-4" />
                </SelectPrimitive.ItemIndicator>
            </span>
            <span className="min-w-0 wrap-anywhere">
                <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
            </span>
        </SelectPrimitive.Item>
    );
}

function SelectLabel({
    className,
    ...properties
}: React.ComponentProps<typeof SelectPrimitive.Label>) {
    return (
        <SelectPrimitive.Label
            className={cn(
                'px-2 py-1.5 text-xs text-muted-foreground',
                className,
            )}
            data-slot="select-label"
            {...properties}
        />
    );
}

function SelectScrollDownButton({
    className,
    ...properties
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
    return (
        <SelectPrimitive.ScrollDownButton
            className={cn(
                'flex cursor-default items-center justify-center py-1',
                className,
            )}
            data-slot="select-scroll-down-button"
            {...properties}
        >
            <ChevronDownIcon className="size-4" />
        </SelectPrimitive.ScrollDownButton>
    );
}

function SelectScrollUpButton({
    className,
    ...properties
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
    return (
        <SelectPrimitive.ScrollUpButton
            className={cn(
                'flex cursor-default items-center justify-center py-1',
                className,
            )}
            data-slot="select-scroll-up-button"
            {...properties}
        >
            <ChevronUpIcon className="size-4" />
        </SelectPrimitive.ScrollUpButton>
    );
}

function SelectSeparator({
    className,
    ...properties
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
    return (
        <SelectPrimitive.Separator
            className={cn(
                'pointer-events-none -mx-1 my-1 h-px bg-border',
                className,
            )}
            data-slot="select-separator"
            {...properties}
        />
    );
}

function SelectTrigger({
    children,
    className,
    onKeyDown,
    onPointerDown,
    size = 'default',
    ...properties
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
    size?: 'default' | 'sm';
}) {
    const pressedTrigger = React.use(PressedTriggerContext);
    const [, setListAlign] = React.use(ListAlignContext);
    return (
        <SelectPrimitive.Trigger
            className={cn(
                FIELD_SURFACE_CLASS,
                'flex h-auto min-h-10 w-full items-center justify-between gap-2 px-3 py-1.5 text-left disabled:pointer-events-none md:min-h-9 md:data-[size=sm]:min-h-8 data-[size=sm]:py-1 [&_svg]:shrink-0 [&>span]:min-w-0 [&>span]:wrap-break-word',
                className,
            )}
            data-size={size}
            data-slot="select-trigger"
            onKeyDown={(event) => {
                onKeyDown?.(event);
                setListAlign(listAlignOf(event.currentTarget));
                if (pressedTrigger) pressedTrigger.current = null;
            }}
            onPointerDown={(event) => {
                onPointerDown?.(event);
                setListAlign(listAlignOf(event.currentTarget));
                if (pressedTrigger)
                    pressedTrigger.current = event.currentTarget;
            }}
            {...properties}
        >
            {children}
            <SelectPrimitive.Icon asChild>
                <ChevronDownIcon className="size-4 opacity-50" />
            </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
    );
}

function SelectValue({
    ...properties
}: React.ComponentProps<typeof SelectPrimitive.Value>) {
    return <SelectPrimitive.Value data-slot="select-value" {...properties} />;
}

export {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectScrollDownButton,
    SelectScrollUpButton,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
};
