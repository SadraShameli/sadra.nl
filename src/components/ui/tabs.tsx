'use client';

import type * as React from 'react';

import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '~/lib/utilities';

function Tabs({
    className,
    orientation = 'horizontal',
    ...properties
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
    return (
        <TabsPrimitive.Root
            className={cn(
                'group/tabs flex gap-2 data-[orientation=horizontal]:flex-col',
                className,
            )}
            data-orientation={orientation}
            data-slot="tabs"
            orientation={orientation}
            {...properties}
        />
    );
}

const PRIMARY_BUTTON = 0;

const TABS_LIST_CLASS =
    'inline-table h-10 items-center justify-center rounded-full bg-muted p-1 text-muted-foreground';

const TABS_TRIGGER_CLASS =
    'inline-flex items-center justify-center rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap ring-offset-background transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50 data-[state=active]:selected-option';

const tabsListVariants = cva(
    'group/tabs-list inline-flex items-center justify-center text-muted-foreground group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col data-[variant=line]:rounded-none',
    {
        defaultVariants: {
            variant: 'default',
        },
        variants: {
            variant: {
                default: TABS_LIST_CLASS,
                line: 'gap-1 bg-transparent',
            },
        },
    },
);

function TabsContent({
    className,
    ...properties
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
    return (
        <TabsPrimitive.Content
            className={cn(
                'flex-1 outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:animate-in data-[state=active]:fade-in-0',
                className,
            )}
            data-slot="tabs-content"
            {...properties}
        />
    );
}

function TabsList({
    className,
    variant = 'default',
    ...properties
}: React.ComponentProps<typeof TabsPrimitive.List> &
    VariantProps<typeof tabsListVariants>) {
    return (
        <TabsPrimitive.List
            className={cn(tabsListVariants({ variant }), className)}
            data-slot="tabs-list"
            data-variant={variant}
            {...properties}
        />
    );
}

function TabsTrigger({
    className,
    onMouseDown,
    ...properties
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
    return (
        <TabsPrimitive.Trigger
            className={cn(
                TABS_TRIGGER_CLASS,
                'relative gap-1.5 before:absolute before:-inset-y-1 before:inset-x-0 md:before:hidden group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start group-data-[variant=line]/tabs-list:rounded-none group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent',
                'after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-right-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-[state=active]:after:opacity-100',
                className,
            )}
            data-slot="tabs-trigger"
            onMouseDown={(event) => {
                onMouseDown?.(event);
                if (event.button !== PRIMARY_BUTTON || event.ctrlKey) return;
                event.currentTarget.focus({ focusVisible: false });
            }}
            {...properties}
        />
    );
}

export {
    Tabs,
    TABS_LIST_CLASS,
    TABS_TRIGGER_CLASS,
    TabsContent,
    TabsList,
    tabsListVariants,
    TabsTrigger,
};
