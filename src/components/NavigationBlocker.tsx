'use client';

import { useTranslations } from 'next-intl';
import {
    type ComponentProps,
    createContext,
    type ReactNode,
    useContext,
    useEffect,
    useState,
} from 'react';

import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import { Link, useRouter } from '~/lib/i18n/navigation';

interface NavigationBlockerState {
    readonly askToLeave: (destination: AppRoute) => void;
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
}: Omit<ComponentProps<typeof Link>, 'href'> & { readonly href: AppRoute }) {
    const { askToLeave, isBlocked } = useNavigationBlocker();
    return (
        <Link
            {...properties}
            href={href}
            onNavigate={(event) => {
                if (isBlocked) {
                    event.preventDefault();
                    askToLeave(href);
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
    const t = useTranslations('common.navigationBlocker');
    const [isBlocked, setIsBlocked] = useState(false);
    const [destination, askToLeave] = useState<AppRoute | null>(null);
    return (
        <NavigationBlockerContext
            value={{ askToLeave, isBlocked, setIsBlocked }}
        >
            {children}
            <ConfirmDialog
                confirmLabel={t('confirm')}
                description={t('description')}
                onConfirm={() => {
                    if (destination !== null) router.push(destination);
                }}
                onOpenChange={(isOpen) => {
                    if (!isOpen) askToLeave(null);
                }}
                open={destination !== null}
                title={t('title')}
            />
        </NavigationBlockerContext>
    );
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

function useNavigationBlocker(): NavigationBlockerState {
    const state = useContext(NavigationBlockerContext);
    if (!state) throw new NavigationBlockerMissingError();
    return state;
}
