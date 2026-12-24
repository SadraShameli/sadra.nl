import 'server-only';

import { resolveRole } from '~/lib/auth/roles';
import { readSession } from '~/lib/auth/session';

import { type DashboardUser } from './DashboardUser';

export async function readDashboardUser(): Promise<DashboardUser | null> {
    const session = await readSession();
    if (session === null) return null;
    const { email, name, role } = session.user;
    return { email, name, role: resolveRole(email, role) };
}
