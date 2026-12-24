import { getLocale } from 'next-intl/server';

import { splitCallbackUrl } from '~/lib/auth/localizedCallback';
import { readSession } from '~/lib/auth/session';
import { redirect } from '~/lib/i18n/navigation';
import { loginSearchSchema } from '~/lib/schemas/url';
import { routes } from '~/lib/site/routes';

export type AuthSearchParams = Promise<
    Record<string, string | string[] | undefined>
>;

const AUTH_PATHS: ReadonlySet<string> = new Set(Object.values(routes.auth));

export async function RedirectWhenSignedIn({
    searchParams,
}: {
    readonly searchParams: AuthSearchParams;
}) {
    const session = await readSession();
    if (!session?.user.id) return null;
    const { callbackUrl } = loginSearchSchema.parse(await searchParams);
    const destination =
        splitCallbackUrl(callbackUrl).callbackUrl ?? routes.home;
    const [pathname = ''] = destination.split(/[?#]/u, 1);
    redirect({
        href: AUTH_PATHS.has(pathname) ? routes.home : destination,
        locale: await getLocale(),
    });
}
