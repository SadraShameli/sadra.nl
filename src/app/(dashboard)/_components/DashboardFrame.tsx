'use client';

import { type ReactNode, useState, useSyncExternalStore } from 'react';

import { SidebarProvider } from '~/components/ui/sidebar';
import { localStorageOrNull } from '~/lib/browserStorage';

const SIDEBAR_STORAGE_KEY = 'dashboard-sidebar';

enum SidebarPreference {
    Collapsed = 'collapsed',
    Expanded = 'expanded',
}

export function DashboardFrame({ children }: { readonly children: ReactNode }) {
    const wasOpen = useSyncExternalStore(
        subscribeToNothing,
        isStoredOpen,
        isOpenOnServer,
    );
    const [choice, setChoice] = useState<boolean | null>(null);
    return (
        <SidebarProvider
            className="app-dashboard min-w-0 bg-sidebar text-sm lg:h-dvh lg:overflow-hidden print:block print:h-auto! print:overflow-visible!"
            onOpenChange={(isOpen) => {
                setChoice(isOpen);
                localStorageOrNull()?.setItem(
                    SIDEBAR_STORAGE_KEY,
                    isOpen
                        ? SidebarPreference.Expanded
                        : SidebarPreference.Collapsed,
                );
            }}
            open={choice ?? wasOpen}
        >
            {children}
        </SidebarProvider>
    );
}

function isOpenOnServer(): boolean {
    return true;
}

function isStoredOpen(): boolean {
    return (
        localStorageOrNull()?.getItem(SIDEBAR_STORAGE_KEY) !==
        SidebarPreference.Collapsed
    );
}

function stopNothing(): void {
    return;
}

function subscribeToNothing(): () => void {
    return stopNothing;
}
