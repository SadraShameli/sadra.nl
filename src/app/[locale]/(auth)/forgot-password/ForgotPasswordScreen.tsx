'use client';

import { startTransition, useState } from 'react';

import { AddressReader } from '~/app/[locale]/(auth)/_components/AddressReader';
import { withCurrentCallbackUrl } from '~/app/[locale]/(auth)/_components/callbackLinks';
import { useRouter } from '~/lib/i18n/navigation';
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
