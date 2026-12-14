import { cacheLife } from 'next/cache';

import {
    getServerSession,
    SESSION_UPDATE_INTERVAL_SECONDS,
} from '~/lib/auth/server';

import { SyncedAccountLink } from './SyncedAccountLink';

export async function SessionAccountLink() {
    'use cache: private';
    cacheLife('minutes');
    const session = await getServerSession();
    const refreshAt =
        session === null
            ? null
            : session.session.updatedAt.getTime() +
              SESSION_UPDATE_INTERVAL_SECONDS * 1000;
    return (
        <SyncedAccountLink
            refreshAt={refreshAt}
            userId={session?.user.id ?? null}
        />
    );
}
