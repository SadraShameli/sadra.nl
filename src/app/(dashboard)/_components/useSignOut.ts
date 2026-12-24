'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { authClient } from '~/lib/auth/client';
import { routes } from '~/lib/site/routes';

export function useSignOut() {
    const queryClient = useQueryClient();
    const [isPending, startTransition] = useTransition();
    const signOut = () =>
        startTransition(async () => {
            const result = await authClient.signOut();
            if (result.error || !result.data.success) {
                toast.error('Could not sign out. Please try again.');
                return;
            }
            queryClient.clear();
            window.location.assign(routes.home);
        });
    return { isPending, signOut };
}
