'use client';

import * as NavigationMenuPrimitive from '@radix-ui/react-navigation-menu';
import { cva } from 'class-variance-authority';
import { ChevronDown } from 'lucide-react';
import * as React from 'react';

import { cn } from '~/lib/utilities';

const OPEN_TRIGGER_SELECTOR =
    '[data-slot=navigation-menu-trigger][data-state=open]';
const OPEN_CONTENT_SELECTOR =
    '[data-slot=navigation-menu-content][data-state=open]';
const CENTERING_DIVISOR = 2;

function useViewportAnchor(
    rootReference: React.RefObject<HTMLElement | null>,
    anchorReference: React.RefObject<HTMLDivElement | null>,
    hasViewport: boolean,
): void {
    React.useLayoutEffect(() => {
        const root = rootReference.current;
        const anchor = anchorReference.current;
        if (!hasViewport || root === null || anchor === null) return;
        const place = () => {
            const trigger = root.querySelector(OPEN_TRIGGER_SELECTOR);
            const content = anchor.querySelector(OPEN_CONTENT_SELECTOR);
            if (trigger === null || content === null) return;
            const { width } = content.getBoundingClientRect();
            const rootBox = root.getBoundingClientRect();
            const triggerBox = trigger.getBoundingClientRect();
            const room = rootBox.width - width;
            const centered =
                triggerBox.left -
                rootBox.left +
                (triggerBox.width - width) / CENTERING_DIVISOR;
            const left = `${String(
                room < 0
                    ? room / CENTERING_DIVISOR
                    : Math.min(Math.max(centered, 0), room),
            )}px`;
            if (anchor.style.left !== left) anchor.style.left = left;
        };
        place();
        const contentObserver = new MutationObserver(place);
        contentObserver.observe(anchor, {
            attributeFilter: ['data-state', 'style'],
            attributes: true,
            childList: true,
            subtree: true,
        });
        const rootObserver = new ResizeObserver(place);
        rootObserver.observe(root);
        return () => {
            contentObserver.disconnect();
            rootObserver.disconnect();
        };
    }, [anchorReference, hasViewport, rootReference]);
}

const NavigationMenu = React.forwardRef<
    React.ComponentRef<typeof NavigationMenuPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Root> & {
        readonly viewport?: boolean;
    }
>(({ children, className, viewport = true, ...properties }, reference) => {
    const rootReference = React.useRef<HTMLElement | null>(null);
    const anchorReference = React.useRef<HTMLDivElement | null>(null);
    useViewportAnchor(rootReference, anchorReference, viewport);
    return (
        <NavigationMenuPrimitive.Root
            className={cn('group/menu relative', className)}
            data-slot="navigation-menu"
            data-viewport={viewport}
            ref={(node) => {
                rootReference.current = node;
                if (typeof reference === 'function') reference(node);
                else if (reference !== null) reference.current = node;
            }}
            {...properties}
        >
            {children}
            {viewport && (
                <div
                    className="absolute top-full left-0 z-10 hidden pt-3 ease-out group-data-[switching=true]/menu:transition-[left] group-data-[switching=true]/menu:duration-200 motion-reduce:transition-none md:block"
                    ref={anchorReference}
                >
                    <NavigationMenuViewport />
                </div>
            )}
        </NavigationMenuPrimitive.Root>
    );
});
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
        className={cn('top-0 left-0 md:absolute', className)}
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
                'relative h-(--radix-navigation-menu-viewport-height) w-(--radix-navigation-menu-viewport-width) overflow-hidden rounded-4xl border glass transition-none duration-100 ease-out group-data-[switching=true]/menu:transition-[width,height] group-data-[switching=true]/menu:duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=open]:animate-in data-[state=open]:fade-in motion-reduce:animate-none motion-reduce:transition-none',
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
