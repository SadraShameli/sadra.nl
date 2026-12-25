import { type Metadata } from 'next';
import { useTranslations } from 'next-intl';
import { Suspense } from 'react';

import { configuredOAuthProviders } from '~/app/[locale]/(auth)/_components/configuredOAuthProviders';
import {
    type AuthSearchParams,
    RedirectWhenSignedIn,
} from '~/app/[locale]/(auth)/_components/RedirectWhenSignedIn';
import { findPageName } from '~/app/[locale]/(dashboard)/_components/readPageName';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { splitCallbackUrl } from '~/lib/auth/localizedCallback';
import { Link } from '~/lib/i18n/navigation';
import { serverText } from '~/lib/i18n/serverText';
import { loginSearchSchema } from '~/lib/schemas/url';
import { isPrivatePath } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';

import { LoginForm } from './LoginForm';

const PASSWORD_RESET = 'reset';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('auth.login');
    return { title: t('title') };
}

export default function LoginPage({
    searchParams,
}: {
    searchParams: AuthSearchParams;
}) {
    const t = useTranslations('auth.login');
    return (
        <>
            <Suspense fallback={null}>
                <RedirectWhenSignedIn searchParams={searchParams} />
            </Suspense>
            <LoginForm
                lead={
                    <Suspense fallback={t('lead')}>
                        <LoginLead searchParams={searchParams} />
                    </Suspense>
                }
                notice={
                    <Suspense fallback={null}>
                        <LoginNotice searchParams={searchParams} />
                    </Suspense>
                }
                providers={configuredOAuthProviders()}
                wayBack={
                    <Suspense fallback={null}>
                        <FreeToolsLink searchParams={searchParams} />
                    </Suspense>
                }
            />
        </>
    );
}

async function FreeToolsLink({
    searchParams,
}: {
    searchParams: AuthSearchParams;
}) {
    if ((await lockedPageName(searchParams)) === null) return null;
    const { t } = await serverText('auth.login');
    return <Link href={routes.propCalculator.index}>{t('freeTools')}</Link>;
}

async function lockedPageName(
    searchParams: AuthSearchParams,
): Promise<null | string> {
    const { callbackUrl } = loginSearchSchema.parse(await searchParams);
    const target = splitCallbackUrl(callbackUrl).callbackUrl;
    const [pathname = ''] = target?.split(/[?#]/u, 1) ?? [];
    return isPrivatePath(pathname) ? findPageName(pathname) : null;
}

async function LoginLead({ searchParams }: { searchParams: AuthSearchParams }) {
    const page = await lockedPageName(searchParams);
    const { t } = await serverText('auth.login');
    return page === null ? t('lead') : t('leadToPage', { page });
}

async function LoginNotice({
    searchParams,
}: {
    searchParams: AuthSearchParams;
}) {
    const { success } = loginSearchSchema.parse(await searchParams);
    if (success !== PASSWORD_RESET) return null;
    const { t } = await serverText('auth.login');
    return <ObjectCardNotice isGood>{t('passwordReset')}</ObjectCardNotice>;
}
