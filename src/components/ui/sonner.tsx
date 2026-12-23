'use client';

import {
    CircleCheck,
    Info,
    LoaderCircle,
    OctagonX,
    TriangleAlert,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { Toaster as Sonner } from 'sonner';

type ToasterProperties = React.ComponentProps<typeof Sonner>;

const toastStyle = {
    '--border-radius': 'var(--radius)',
    '--normal-bg': 'var(--popover)',
    '--normal-border': 'var(--border)',
    '--normal-text': 'var(--popover-foreground)',
} satisfies Record<string, string>;
const Toaster = ({ style, ...properties }: ToasterProperties) => {
    const t = useTranslations('common.notifications');
    const { theme = 'system' } = useTheme();

    return (
        <Sonner
            className="toaster group"
            containerAriaLabel={t('label')}
            icons={{
                error: <OctagonX className="size-4" />,
                info: <Info className="size-4" />,
                loading: <LoaderCircle className="size-4 animate-spin" />,
                success: <CircleCheck className="size-4" />,
                warning: <TriangleAlert className="size-4" />,
            }}
            style={{ ...toastStyle, ...style }}
            theme={theme === 'light' || theme === 'dark' ? theme : 'system'}
            {...properties}
        />
    );
};

export { Toaster };
