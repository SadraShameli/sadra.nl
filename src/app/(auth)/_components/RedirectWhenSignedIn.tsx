import { redirect } from 'next/navigation';

import { readSession } from '~/lib/auth/session';
import { loginSearchSchema } from '~/lib/schemas/url';
import { readCallbackUrl } from '~/lib/site/privateRoutes';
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
    const destination = readCallbackUrl(
        new URLSearchParams(callbackUrl ? { callbackUrl } : {}),
    );
    const [pathname = ''] = destination.split(/[?#]/u, 1);
    redirect(AUTH_PATHS.has(pathname) ? routes.home : destination);
}
