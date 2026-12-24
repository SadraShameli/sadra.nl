import { type Metadata } from 'next';
import { Suspense } from 'react';

import {
    type AuthSearchParams,
    RedirectWhenSignedIn,
} from '~/app/(auth)/_components/RedirectWhenSignedIn';

import { CodeForm } from './CodeForm';

export const metadata: Metadata = { title: 'Enter the code' };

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
