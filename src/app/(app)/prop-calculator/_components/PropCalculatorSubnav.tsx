'use client';

import type { ReactNode } from 'react';

import {
    type RouteSubnavItem,
    RouteSubnavLayout,
} from '~/app/(app)/_components/RouteSubnav';

import { useToolNavItems } from './useToolNavItems';

export function PropCalculatorSubnav({
    children,
}: {
    readonly children: ReactNode;
}) {
    return (
        <ToolGroupNavigation items={useToolNavItems()}>
            {children}
        </ToolGroupNavigation>
    );
}

export function ToolGroupNavigation({
    children,
    items,
}: {
    readonly children: ReactNode;
    readonly items: readonly RouteSubnavItem[];
}) {
    return (
        <RouteSubnavLayout
            ariaLabel="Prop calculator tools"
            className="app-prop-calculator__subnav"
            items={items}
        >
            {children}
        </RouteSubnavLayout>
    );
}
