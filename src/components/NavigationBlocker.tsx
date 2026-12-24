'use client';

import type { UrlObject } from 'node:url';

import { type Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    type ComponentProps,
    createContext,
    type ReactNode,
    useContext,
    useEffect,
    useState,
} from 'react';

import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { parseSameOriginRoute } from '~/lib/site/routes';

interface Leave {
    readonly destination?: Route;
    readonly run?: () => void;
}

interface NavigationBlockerState {
    readonly askToLeave: (leave: Leave) => void;
    readonly isBlocked: boolean;
    readonly setIsBlocked: (isBlocked: boolean) => void;
}

export class NavigationBlockerMissingError extends Error {
    constructor() {
        super('Navigation blocker used outside a NavigationBlockerProvider');
        this.name = 'NavigationBlockerMissingError';
    }
}

const NavigationBlockerContext = createContext<NavigationBlockerState | null>(
    null,
);

export function BlockableLink({
    href,
    onNavigate,
    ...properties
}: Omit<ComponentProps<typeof Link>, 'href'> & {
    readonly href: Route | UrlObject;
}) {
    const blocker = useContext(NavigationBlockerContext);
    return (
        <Link
            {...properties}
            href={href}
            onNavigate={(event) => {
                if (blocker?.isBlocked === true) {
                    event.preventDefault();
                    blocker.askToLeave({ destination: routeOf(href) });
                    return;
                }
                onNavigate?.(event);
            }}
        />
    );
}

export function NavigationBlockerProvider({
    children,
}: {
    readonly children: ReactNode;
}) {
    const router = useRouter();
    const [isBlocked, setIsBlocked] = useState(false);
    const [leave, askToLeave] = useState<Leave | null>(null);
    return (
        <NavigationBlockerContext
            value={{ askToLeave, isBlocked, setIsBlocked }}
        >
            {children}
            <ConfirmDialog
                confirmLabel="Leave"
                description="You have unsaved changes. Leaving now discards them."
                onConfirm={() => {
                    leave?.run?.();
                    if (leave?.destination !== undefined) {
                        router.push(leave.destination);
                    }
                }}
                onOpenChange={(isOpen) => {
                    if (!isOpen) askToLeave(null);
                }}
                open={leave !== null}
                title="Leave without saving?"
            />
        </NavigationBlockerContext>
    );
}

export function useAskBeforeLosingChanges(): (run: () => void) => void {
    const { askToLeave, isBlocked } = useNavigationBlocker();
    return (run) => {
        if (isBlocked) askToLeave({ run });
        else run();
    };
}

export function useBlockNavigationWhile(isUnsaved: boolean): void {
    const { setIsBlocked } = useNavigationBlocker();

    useEffect(() => {
        setIsBlocked(isUnsaved);
        if (!isUnsaved) return;
        const warnBeforeUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
        };
        window.addEventListener('beforeunload', warnBeforeUnload);
        return () => {
            window.removeEventListener('beforeunload', warnBeforeUnload);
            setIsBlocked(false);
        };
    }, [isUnsaved, setIsBlocked]);
}

function routeOf(href: Route | UrlObject): Route {
    if (typeof href === 'string') return href;
    const { hash, pathname, search } = href;
    const target = new URL(pathname ?? '', window.location.href);
    target.search = search ?? '';
    target.hash = hash ?? '';
    return parseSameOriginRoute(
        `${target.pathname}${target.search}${target.hash}`,
    );
}

function useNavigationBlocker(): NavigationBlockerState {
    const state = useContext(NavigationBlockerContext);
    if (!state) throw new NavigationBlockerMissingError();
    return state;
}
