import { readSession } from '~/lib/auth/session';

import { SyncedAccountLink } from './SyncedAccountLink';

export async function SessionAccountLink() {
    const session = await readSession();
    return (
        <SyncedAccountLink
            refreshAt={session?.refreshAt ?? null}
            userId={session?.user.id ?? null}
        />
    );
}
