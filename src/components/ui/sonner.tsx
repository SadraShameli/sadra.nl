'use client';

import {
    CircleCheck,
    Info,
    LoaderCircle,
    OctagonX,
    TriangleAlert,
    X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useEffect } from 'react';
import { Toaster as Sonner, toast, useSonner } from 'sonner';

import { useDoesMediaMatch } from '~/components/useDoesMediaMatch';

type ToasterProperties = React.ComponentProps<typeof Sonner>;

const PHONE_QUERY = '(width < 768px)';

const ABOVE_SAVE_BAR = { bottom: 88 };

const BELOW_TOP_BAR = { left: 16, right: 16, top: 64 };

const CLOSE_BUTTON_CLASS =
    'top-1/2! right-2! left-auto! order-last size-8! -translate-y-1/2! transform-none! rounded-md! border-0! bg-transparent! text-muted-foreground! hover:text-foreground! [&>svg]:size-4';

const toastStyle = {
    '--border-radius': 'var(--radius)',
    '--normal-bg': 'var(--popover)',
    '--normal-border': 'var(--border)',
    '--normal-text': 'var(--popover-foreground)',
} satisfies Record<string, string>;
const Toaster = ({ position, style, ...properties }: ToasterProperties) => {
    const t = useTranslations('common');
    const { theme = 'system' } = useTheme();
    const isPhone = useDoesMediaMatch(PHONE_QUERY);
    useDismissErrorsOnInput();

    return (
        <Sonner
            className="toaster group"
            closeButton
            containerAriaLabel={t('notifications.label')}
            icons={{
                close: <X aria-hidden />,
                error: <OctagonX className="size-4 text-destructive" />,
                info: <Info className="size-4" />,
                loading: <LoaderCircle className="size-4 animate-spin" />,
                success: <CircleCheck className="size-4" />,
                warning: <TriangleAlert className="size-4" />,
            }}
            mobileOffset={BELOW_TOP_BAR}
            offset={isPhone ? BELOW_TOP_BAR : ABOVE_SAVE_BAR}
            position={isPhone ? 'top-center' : position}
            style={{ ...toastStyle, ...style }}
            theme={theme === 'light' || theme === 'dark' ? theme : 'system'}
            toastOptions={{
                classNames: {
                    closeButton: CLOSE_BUTTON_CLASS,
                    toast: 'pr-12!',
                },
                closeButtonAriaLabel: t('actions.close'),
            }}
            {...properties}
        />
    );
};

function useDismissErrorsOnInput(): void {
    const { toasts } = useSonner();
    useEffect(() => {
        const failed = toasts.filter((shown) => shown.type === 'error');
        if (failed.length === 0) return;
        const dismiss = () => {
            for (const { id } of failed) toast.dismiss(id);
        };
        document.addEventListener('input', dismiss);
        return () => document.removeEventListener('input', dismiss);
    }, [toasts]);
}

export { Toaster };
