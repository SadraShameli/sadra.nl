import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    type AuthSearchParams,
    RedirectWhenSignedIn,
} from '~/app/(auth)/_components/RedirectWhenSignedIn';

import { EmailLinkForm } from './EmailLinkForm';

export const metadata: Metadata = { title: 'Sign in by email' };

export default function EmailLinkPage({
    searchParams,
}: {
    searchParams: AuthSearchParams;
}) {
    return (
        <>
            <Suspense fallback={null}>
                <RedirectWhenSignedIn searchParams={searchParams} />
            </Suspense>
            <EmailLinkForm />
        </>
    );
}
