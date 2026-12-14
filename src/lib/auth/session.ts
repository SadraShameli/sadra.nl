import 'server-only';

import { getServerSession, type Session } from '~/lib/auth/server';

export interface SessionView {
    readonly user: Session['user'];
}

export async function readSession(): Promise<null | SessionView> {
    const session = await getServerSession();
    return session === null ? null : { user: session.user };
}
