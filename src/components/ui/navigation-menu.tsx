'use client';

import * as NavigationMenuPrimitive from '@radix-ui/react-navigation-menu';
import { cva } from 'class-variance-authority';
import { ChevronDown } from 'lucide-react';
import * as React from 'react';

import { cn } from '~/lib/utilities';

const NavigationMenu = React.forwardRef<
    React.ComponentRef<typeof NavigationMenuPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Root>
>(({ className, ...properties }, reference) => (
    <NavigationMenuPrimitive.Root
        className={cn('relative', className)}
        data-slot="navigation-menu"
        ref={reference}
        {...properties}
    />
));
NavigationMenu.displayName = NavigationMenuPrimitive.Root.displayName;

const NavigationMenuList = React.forwardRef<
    React.ComponentRef<typeof NavigationMenuPrimitive.List>,
    React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.List>
>(({ className, ...properties }, reference) => (
    <NavigationMenuPrimitive.List
        className={cn('m-0 flex list-none items-center gap-0.5 p-0', className)}
        data-slot="navigation-menu-list"
        ref={reference}
        {...properties}
    />
));
NavigationMenuList.displayName = NavigationMenuPrimitive.List.displayName;

function NavigationMenuItem(
    properties: React.ComponentProps<typeof NavigationMenuPrimitive.Item>,
) {
    return (
        <NavigationMenuPrimitive.Item
            data-slot="navigation-menu-item"
            {...properties}
        />
    );
}

const NAVIGATION_MENU_ITEM_CLASS =
    'relative inline-flex items-center gap-1 rounded-full px-3.5 py-2.5 text-[15px] leading-[1.2] font-medium whitespace-nowrap text-ink-nav focus-camel transition-colors hover:text-ink';

const NavigationMenuLink = React.forwardRef<
    React.ComponentRef<typeof NavigationMenuPrimitive.Link>,
    React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Link>
>(({ className, ...properties }, reference) => (
    <NavigationMenuPrimitive.Link
        className={cn(
            NAVIGATION_MENU_ITEM_CLASS,
            'aria-[current=location]:text-ink aria-[current=page]:text-ink',
            className,
        )}
        data-slot="navigation-menu-link"
        ref={reference}
        {...properties}
    />
));
NavigationMenuLink.displayName = NavigationMenuPrimitive.Link.displayName;

const navigationMenuTriggerStyle = cva(NAVIGATION_MENU_ITEM_CLASS);
const NavigationMenuTrigger = React.forwardRef<
    React.ComponentRef<typeof NavigationMenuPrimitive.Trigger>,
    React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Trigger>
>(({ children, className, ...properties }, reference) => (
    <NavigationMenuPrimitive.Trigger
        className={cn(
            navigationMenuTriggerStyle(),
            'group data-[state=open]:text-ink',
            className,
        )}
        data-slot="navigation-menu-trigger"
        ref={reference}
        {...properties}
    >
        {children}
        <ChevronDown
            aria-hidden
            className="size-3.5 transition duration-200 group-data-[state=open]:rotate-180"
            strokeWidth={1.6}
        />
    </NavigationMenuPrimitive.Trigger>
));
NavigationMenuTrigger.displayName = NavigationMenuPrimitive.Trigger.displayName;

const NavigationMenuContent = React.forwardRef<
    React.ComponentRef<typeof NavigationMenuPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Content>
>(({ className, ...properties }, reference) => (
    <NavigationMenuPrimitive.Content
        className={cn(
            'absolute inset-x-0 top-(--bar-height) transition-opacity duration-200 data-[state=closed]:opacity-0 data-[state=open]:animate-in data-[state=open]:fade-in',
            className,
        )}
        data-slot="navigation-menu-content"
        ref={reference}
        {...properties}
    />
));
NavigationMenuContent.displayName = NavigationMenuPrimitive.Content.displayName;

function NavigationMenuIndicator({
    className,
    ...properties
}: React.ComponentProps<typeof NavigationMenuPrimitive.Indicator>) {
    return (
        <NavigationMenuPrimitive.Indicator
            className={cn(
                'top-full z-1 flex h-1.5 items-end justify-center overflow-hidden data-[state=hidden]:animate-out data-[state=hidden]:fade-out data-[state=visible]:animate-in data-[state=visible]:fade-in',
                className,
            )}
            data-slot="navigation-menu-indicator"
            {...properties}
        >
            <div className="relative top-[60%] size-2 rotate-45 rounded-tl-sm bg-border shadow-md" />
        </NavigationMenuPrimitive.Indicator>
    );
}

function NavigationMenuViewport({
    className,
    ...properties
}: React.ComponentProps<typeof NavigationMenuPrimitive.Viewport>) {
    return (
        <NavigationMenuPrimitive.Viewport
            className={cn(
                'relative h-(--bar-height) overflow-hidden transition-[height] duration-400 ease-[cubic-bezier(0.3,1.2,0.4,1)] data-[state=closed]:animate-out data-[state=open]:h-[calc(var(--bar-height)+var(--radix-navigation-menu-viewport-height,0px))]',
                className,
            )}
            data-slot="navigation-menu-viewport"
            {...properties}
        />
    );
}

export {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuIndicator,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    navigationMenuTriggerStyle,
    NavigationMenuViewport,
};
