import 'server-only';
import { cacheLife } from 'next/cache';

import {
    getServerSession,
    type Session,
    SESSION_UPDATE_INTERVAL_SECONDS,
} from '~/lib/auth/server';

export interface SessionView {
    readonly refreshAt: number;
    readonly user: Session['user'];
}

export async function readSession(): Promise<null | SessionView> {
    'use cache: private';
    cacheLife('minutes');
    const session = await getServerSession();
    return session === null
        ? null
        : {
              refreshAt:
                  session.session.updatedAt.getTime() +
                  SESSION_UPDATE_INTERVAL_SECONDS * 1000,
              user: session.user,
          };
}
