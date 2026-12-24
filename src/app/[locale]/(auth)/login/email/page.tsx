import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    type AuthSearchParams,
    RedirectWhenSignedIn,
} from '~/app/[locale]/(auth)/_components/RedirectWhenSignedIn';
import { serverText } from '~/lib/i18n/serverText';

import { EmailLinkForm } from './EmailLinkForm';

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

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('auth.emailLink');
    return { title: t('title') };
}
