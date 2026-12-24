'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { routes } from '~/lib/site/routes';

export function useSignOut() {
    const t = useTranslations('navigation.account');
    const queryClient = useQueryClient();
    const [isPending, startTransition] = useTransition();
    const signOut = () =>
        startTransition(async () => {
            const { authClient } = await import('./client');
            const result = await authClient.signOut();
            if (result.error || !result.data.success) {
                toast.error(t('signOutFailed'));
                return;
            }
            queryClient.clear();
            window.location.assign(routes.home);
        });
    return {
        isPending,
        label: t(isPending ? 'signingOut' : 'signOut'),
        signOut,
    };
}
