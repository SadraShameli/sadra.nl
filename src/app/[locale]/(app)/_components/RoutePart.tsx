'use client';

import { type ReactNode, Suspense } from 'react';

import { type AppRoute } from '~/lib/i18n/AppRoute';
import { usePathname } from '~/lib/i18n/navigation';

interface RoutePartProperties {
    readonly children: ReactNode;
    readonly route: AppRoute;
}

export function EverywhereExcept({ children, route }: RoutePartProperties) {
    return (
        <Suspense fallback={children}>
            <OnRoute isShownThere={false} route={route}>
                {children}
            </OnRoute>
        </Suspense>
    );
}

export function OnlyOn({ children, route }: RoutePartProperties) {
    return (
        <Suspense fallback={null}>
            <OnRoute isShownThere route={route}>
                {children}
            </OnRoute>
        </Suspense>
    );
}

function OnRoute({
    children,
    isShownThere,
    route,
}: RoutePartProperties & { readonly isShownThere: boolean }) {
    const isThere = usePathname() === route;
    return isThere === isShownThere ? children : null;
}
