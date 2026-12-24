import {
    getServerSession,
    SESSION_UPDATE_INTERVAL_SECONDS,
} from '~/lib/auth/server';

import { SyncedAccountMenu } from './SyncedAccountMenu';

export async function SessionAccountMenu() {
    const session = await getServerSession();
    const refreshAt =
        session === null
            ? null
            : session.session.updatedAt.getTime() +
              SESSION_UPDATE_INTERVAL_SECONDS * 1000;
    return (
        <SyncedAccountMenu
            refreshAt={refreshAt}
            userId={session?.user.id ?? null}
        />
    );
}
