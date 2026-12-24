import { type Metadata } from 'next';
import { Suspense } from 'react';

import { configuredOAuthProviders } from '~/app/(auth)/_components/configuredOAuthProviders';
import {
    type AuthSearchParams,
    RedirectWhenSignedIn,
} from '~/app/(auth)/_components/RedirectWhenSignedIn';
import { FlashToast } from '~/components/FlashToast';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { loginSearchSchema } from '~/lib/schemas/url';

import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'Sign in' };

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
    const { error, success } = loginSearchSchema.parse(await searchParams);
    return (
        <>
            {success === 'reset' && (
                <FlashToast message="Password reset. Sign in with your new password." />
            )}
            {success === 'created' && (
                <FlashToast message="Account created. Sign in to continue." />
            )}
            {error && (
                <ObjectCardNotice>Invalid email or password.</ObjectCardNotice>
            )}
        </>
    );
}
