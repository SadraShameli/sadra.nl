import { type LinkProps } from 'next/link';
import { useEffect } from 'react';

import { type AppRoute } from '~/lib/i18n/AppRoute';
import { useText } from '~/lib/i18n/useText';

type NavigateHandler = NonNullable<LinkProps<AppRoute>['onNavigate']>;

export function useUnsavedChangesGuard(isDirty: boolean): NavigateHandler {
    const { t } = useText('propAccountDetail');
    useEffect(() => {
        if (!isDirty) return;
        const holdUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
        };
        window.addEventListener('beforeunload', holdUnload);
        return () => {
            window.removeEventListener('beforeunload', holdUnload);
        };
    }, [isDirty]);

    return (event) => {
        if (isDirty && !window.confirm(t('shared.unsavedChanges'))) {
            event.preventDefault();
        }
    };
}
