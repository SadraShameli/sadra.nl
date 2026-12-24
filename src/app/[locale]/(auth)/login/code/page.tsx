import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    type AuthSearchParams,
    RedirectWhenSignedIn,
} from '~/app/[locale]/(auth)/_components/RedirectWhenSignedIn';
import { serverText } from '~/lib/i18n/serverText';

import { CodeForm } from './CodeForm';

export default function CodePage({
    searchParams,
}: {
    searchParams: AuthSearchParams;
}) {
    return (
        <>
            <Suspense fallback={null}>
                <RedirectWhenSignedIn searchParams={searchParams} />
            </Suspense>
            <CodeForm />
        </>
    );
}

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('auth.code');
    return { title: t('title') };
}
