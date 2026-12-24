import { getLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import 'server-only';

import { isAdminOrAbove, isRoot } from '~/lib/auth/roles';
import { type Session } from '~/lib/auth/server';
import { readSession } from '~/lib/auth/session';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import { redirect } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';

export async function requireAdminUser(): Promise<Session['user']> {
    const user = await requireSessionUser();
    if (!isAdminOrAbove(user.role)) notFound();
    return user;
}

export async function requireRootUser(): Promise<Session['user']> {
    const user = await requireSessionUser();
    if (!isRoot(user.role)) notFound();
    return user;
}

export async function requireSessionUser(
    loginRoute: AppRoute = routes.auth.login,
): Promise<Session['user']> {
    const session = await readSession();
    if (!session?.user.id) {
        redirect({ href: loginRoute, locale: await getLocale() });
    }
    await connection();
    return session.user;
}
