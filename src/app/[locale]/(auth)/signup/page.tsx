import { type Metadata } from 'next';
import { Suspense } from 'react';

import { configuredOAuthProviders } from '~/app/[locale]/(auth)/_components/configuredOAuthProviders';
import {
    type AuthSearchParams,
    RedirectWhenSignedIn,
} from '~/app/[locale]/(auth)/_components/RedirectWhenSignedIn';
import { serverText } from '~/lib/i18n/serverText';

import { SignupForm } from './SignupForm';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('auth.signup');
    return { title: t('title') };
}

export default function SignupPage({
    searchParams,
}: {
    searchParams: AuthSearchParams;
}) {
    return (
        <>
            <Suspense fallback={null}>
                <RedirectWhenSignedIn searchParams={searchParams} />
            </Suspense>
            <SignupForm providers={configuredOAuthProviders()} />
        </>
    );
}
