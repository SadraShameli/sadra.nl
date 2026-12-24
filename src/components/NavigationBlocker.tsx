'use client';

import type { UrlObject } from 'node:url';

import { type Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    type ComponentProps,
    createContext,
    type ReactNode,
    type RefObject,
    useContext,
    useEffect,
    useRef,
    useState,
} from 'react';

import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { parseSameOriginRoute } from '~/lib/site/routes';

interface Leave {
    readonly destination?: Route;
    readonly isLeavingSite?: boolean;
    readonly run?: () => void;
}

interface NavigationBlockerState {
    readonly askToLeave: (leave: Leave) => void;
    readonly isBlocked: boolean;
    readonly isLeavingSite: RefObject<boolean>;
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
    const isLeavingSite = useRef(false);
    return (
        <NavigationBlockerContext
            value={{ askToLeave, isBlocked, isLeavingSite, setIsBlocked }}
        >
            {children}
            <ConfirmDialog
                confirmLabel="Leave"
                description="You have unsaved changes. Leaving now discards them."
                onConfirm={() => {
                    isLeavingSite.current = leave?.isLeavingSite === true;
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

export function useAskBeforeLeavingSite(): {
    readonly ask: (run: () => void) => void;
    readonly stay: () => void;
} {
    const { askToLeave, isBlocked, isLeavingSite } = useNavigationBlocker();
    return {
        ask: (run) => {
            if (isBlocked) askToLeave({ isLeavingSite: true, run });
            else run();
        },
        stay: () => {
            isLeavingSite.current = false;
        },
    };
}

export function useAskBeforeLosingChanges(): (run: () => void) => void {
    const { askToLeave, isBlocked } = useNavigationBlocker();
    return (run) => {
        if (isBlocked) askToLeave({ run });
        else run();
    };
}

export function useBlockNavigationWhile(isUnsaved: boolean): void {
    const { askToLeave, isLeavingSite, setIsBlocked } = useNavigationBlocker();

    useEffect(() => {
        setIsBlocked(isUnsaved);
        if (!isUnsaved) return;
        const warnBeforeUnload = (event: BeforeUnloadEvent) => {
            if (!isLeavingSite.current) event.preventDefault();
        };
        window.addEventListener('beforeunload', warnBeforeUnload);
        const releaseHistory = holdHistoryTraversal(askToLeave);
        return () => {
            releaseHistory();
            window.removeEventListener('beforeunload', warnBeforeUnload);
            setIsBlocked(false);
        };
    }, [askToLeave, isLeavingSite, isUnsaved, setIsBlocked]);
}

function holdHistoryTraversal(askToLeave: (leave: Leave) => void): () => void {
    if (!('navigation' in window)) return () => undefined;
    const { navigation } = window;
    let isConfirmed = false;
    const releaseAfter = async ({ finished }: NavigationResult) => {
        await Promise.allSettled([finished]);
        isConfirmed = false;
    };
    const hold = (event: NavigateEvent) => {
        if (
            isConfirmed ||
            event.navigationType !== 'traverse' ||
            event.hashChange ||
            !event.cancelable
        )
            return;
        event.preventDefault();
        const { key } = event.destination;
        askToLeave({
            run: () => {
                isConfirmed = true;
                void releaseAfter(navigation.traverseTo(key));
            },
        });
    };
    navigation.addEventListener('navigate', hold);
    return () => navigation.removeEventListener('navigate', hold);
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
