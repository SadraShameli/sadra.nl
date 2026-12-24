'use client';

import { useRouter } from 'next/navigation';
import { startTransition, useState } from 'react';

import { AddressReader } from '~/app/(auth)/_components/AddressReader';
import { withCurrentCallbackUrl } from '~/app/(auth)/_components/callbackLinks';
import { routes } from '~/lib/site/routes';

import { ForgotPasswordForm } from './ForgotPasswordForm';
import { ResetLinkSent } from './ResetLinkSent';

export function ForgotPasswordScreen({
    isSent: addressIsSent,
}: {
    readonly isSent: Promise<boolean>;
}) {
    const router = useRouter();
    const [isSent, setIsSent] = useState(false);
    const showSent = () => {
        startTransition(() => {
            setIsSent(true);
            router.push(
                withCurrentCallbackUrl(routes.auth.forgotPassword, { sent: 1 }),
            );
        });
    };
    return (
        <>
            <AddressReader onRead={setIsSent} value={addressIsSent} />
            {isSent ? (
                <ResetLinkSent />
            ) : (
                <ForgotPasswordForm onSent={showSent} />
            )}
        </>
    );
}
