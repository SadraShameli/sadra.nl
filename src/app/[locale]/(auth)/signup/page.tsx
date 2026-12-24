import { type Metadata } from 'next';
import { Suspense } from 'react';

import { configuredOAuthProviders } from '~/app/[locale]/(auth)/_components/configuredOAuthProviders';
import {
    type AuthSearchParams,
    RedirectWhenSignedIn,
} from '~/app/[locale]/(auth)/_components/RedirectWhenSignedIn';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { serverText } from '~/lib/i18n/serverText';
import { signupSearchSchema } from '~/lib/schemas/url';

import { SignupForm } from './SignupForm';

const EMAIL_TAKEN = 'taken';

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
            <SignupForm
                notice={
                    <Suspense fallback={null}>
                        <SignupNotice searchParams={searchParams} />
                    </Suspense>
                }
                providers={configuredOAuthProviders()}
            />
        </>
    );
}

async function SignupNotice({
    searchParams,
}: {
    searchParams: AuthSearchParams;
}) {
    const { error } = signupSearchSchema.parse(await searchParams);
    if (!error) return null;
    const { t } = await serverText('auth.signup');
    return (
        <ObjectCardNotice>
            {t(error === EMAIL_TAKEN ? 'taken' : 'fallback')}
        </ObjectCardNotice>
    );
}
