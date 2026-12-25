'use client';

import { type ReactNode, useState, useSyncExternalStore } from 'react';

import { useCoverAtmosphere } from '~/components/atmosphere/atmosphereCover';
import { SidebarProvider } from '~/components/ui/sidebar';
import { useDoesMediaMatch } from '~/components/useDoesMediaMatch';
import { useIsClient } from '~/components/useIsClient';
import { localStorageOrNull } from '~/lib/browserStorage';
import { cn } from '~/lib/utilities';

const SIDEBAR_STORAGE_KEY = 'dashboard-sidebar';

const NARROW_QUERY = '(width < 1200px)';

export const FOLDED_BEFORE_START_CLASS =
    'max-[1200px]:in-data-[starting=true]:hidden';

enum SidebarPreference {
    Collapsed = 'collapsed',
    Expanded = 'expanded',
}

export function DashboardFrame({ children }: { readonly children: ReactNode }) {
    useCoverAtmosphere();
    const stored = useSyncExternalStore(
        subscribeToNothing,
        storedPreference,
        noPreference,
    );
    const isStarting = !useIsClient();
    const isNarrow = useDoesMediaMatch(NARROW_QUERY);
    const [choice, setChoice] = useState<boolean | null>(null);
    return (
        <SidebarProvider
            className={cn(
                'app-dashboard min-w-0 bg-sidebar text-sm lg:h-dvh lg:overflow-hidden print:block print:h-auto! print:overflow-visible!',
                isStarting &&
                    'max-[1200px]:[--sidebar-width:var(--sidebar-width-icon)]!',
            )}
            data-starting={isStarting}
            onOpenChange={(isOpen) => {
                setChoice(isOpen);
                localStorageOrNull()?.setItem(
                    SIDEBAR_STORAGE_KEY,
                    isOpen
                        ? SidebarPreference.Expanded
                        : SidebarPreference.Collapsed,
                );
            }}
            open={choice ?? stored ?? !isNarrow}
        >
            {children}
        </SidebarProvider>
    );
}

function noPreference(): null {
    return null;
}

function stopNothing(): void {
    return;
}

function storedPreference(): boolean | null {
    const stored = localStorageOrNull()?.getItem(SIDEBAR_STORAGE_KEY);
    if (stored === SidebarPreference.Collapsed.valueOf()) return false;
    return stored === SidebarPreference.Expanded.valueOf() ? true : null;
}

function subscribeToNothing(): () => void {
    return stopNothing;
}
