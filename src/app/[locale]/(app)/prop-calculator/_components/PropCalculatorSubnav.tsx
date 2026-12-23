'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import {
    type RouteSubnavItem,
    RouteSubnavLayout,
} from '~/app/[locale]/(app)/_components/RouteSubnav';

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
    const t = useTranslations('navigation');
    return (
        <RouteSubnavLayout
            ariaLabel={t('calculatorTools.pages')}
            className="app-prop-calculator__subnav"
            items={items}
        >
            {children}
        </RouteSubnavLayout>
    );
}
