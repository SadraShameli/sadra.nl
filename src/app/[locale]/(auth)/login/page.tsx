import { type Metadata } from 'next';
import { Suspense } from 'react';

import { configuredOAuthProviders } from '~/app/[locale]/(auth)/_components/configuredOAuthProviders';
import {
    type AuthSearchParams,
    RedirectWhenSignedIn,
} from '~/app/[locale]/(auth)/_components/RedirectWhenSignedIn';
import { FlashToast } from '~/components/FlashToast';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { serverText } from '~/lib/i18n/serverText';
import { loginSearchSchema } from '~/lib/schemas/url';

import { LoginForm } from './LoginForm';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('auth.login');
    return { title: t('title') };
}

export default function LoginPage({
    searchParams,
}: {
    searchParams: AuthSearchParams;
}) {
    return (
        <>
            <Suspense fallback={null}>
                <RedirectWhenSignedIn searchParams={searchParams} />
            </Suspense>
            <LoginForm
                notice={
                    <Suspense fallback={null}>
                        <LoginNotices searchParams={searchParams} />
                    </Suspense>
                }
                providers={configuredOAuthProviders()}
            />
        </>
    );
}

async function LoginNotices({
    searchParams,
}: {
    searchParams: AuthSearchParams;
}) {
    const { t } = await serverText('auth.login');
    const { error, success } = loginSearchSchema.parse(await searchParams);
    return (
        <>
            {success === 'reset' && <FlashToast message={t('passwordReset')} />}
            {success === 'created' && <FlashToast message={t('created')} />}
            {error && <ObjectCardNotice>{t('failed')}</ObjectCardNotice>}
        </>
    );
}
