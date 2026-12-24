import { type Metadata } from 'next';
import { Suspense } from 'react';

import { configuredOAuthProviders } from '~/app/(auth)/_components/configuredOAuthProviders';
import {
    type AuthSearchParams,
    RedirectWhenSignedIn,
} from '~/app/(auth)/_components/RedirectWhenSignedIn';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { signupSearchSchema } from '~/lib/schemas/url';

import { SignupForm } from './SignupForm';

const errorMessages: Record<string, string> = {
    taken: 'An account with that email already exists.',
};

export const metadata: Metadata = { title: 'Create account' };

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
    return error ? (
        <ObjectCardNotice>
            {errorMessages[error] ?? 'Something went wrong.'}
        </ObjectCardNotice>
    ) : null;
}
