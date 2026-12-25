'use client';

import { useEffect } from 'react';

import { forgetLastFigures } from '~/lib/browserStorage';

import { AccountMenu } from './AccountMenu';

export function SyncedAccountMenu({
    refreshAt,
    userId,
}: {
    readonly refreshAt: null | number;
    readonly userId: null | string;
}) {
    useEffect(() => {
        if (userId === null) forgetLastFigures();
    }, [userId]);
    useEffect(() => {
        let revision = 0;
        const check = async () => {
            if (document.visibilityState !== 'visible') return;
            const request = ++revision;
            const { authClient } = await import('~/lib/auth/client');
            const { data, error } = await authClient.getSession();
            if (
                request === revision &&
                !error &&
                (data?.user.id ?? null) !== userId
            )
                window.location.reload();
        };
        const visible = () => {
            void check();
        };
        const restore = (event: PageTransitionEvent) => {
            if (event.persisted) void check();
        };
        if (refreshAt !== null && Date.now() >= refreshAt) void check();
        document.addEventListener('visibilitychange', visible);
        window.addEventListener('pageshow', restore);
        return () => {
            revision++;
            document.removeEventListener('visibilitychange', visible);
            window.removeEventListener('pageshow', restore);
        };
    }, [refreshAt, userId]);
    return <AccountMenu signedIn={Boolean(userId)} />;
}
