import { and, eq, gt, type SQL } from 'drizzle-orm';
import 'server-only';

import { session } from '~/server/db/schemas/auth';

export function activeSessionFilter(
    userId: string,
    now: Date,
): SQL | undefined {
    return and(eq(session.userId, userId), gt(session.expiresAt, now));
}
