'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { useAskBeforeLeavingSite } from '~/components/NavigationBlocker';
import { forgetLastFigures } from '~/lib/browserStorage';
import { routes } from '~/lib/site/routes';

export function useSignOut() {
    const t = useTranslations('navigation.account');
    const queryClient = useQueryClient();
    const [isPending, startTransition] = useTransition();
    const { ask, stay } = useAskBeforeLeavingSite();
    const leave = () =>
        startTransition(async () => {
            const { authClient } = await import('./client');
            const result = await authClient.signOut();
            if (result.error || !result.data.success) {
                stay();
                toast.error(t('signOutFailed'));
                return;
            }
            queryClient.clear();
            forgetLastFigures();
            window.location.assign(routes.home);
        });
    return {
        isPending,
        label: t(isPending ? 'signingOut' : 'signOut'),
        signOut: () => ask(leave),
    };
}
