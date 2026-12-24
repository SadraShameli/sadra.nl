'use client';

import { useState } from 'react';

import { AddressReader } from '~/app/[locale]/(auth)/_components/AddressReader';

import { ResetLinkExpired } from './ResetLinkExpired';
import { ResetPasswordForm } from './ResetPasswordForm';

export function ResetPasswordScreen({
    token: addressToken,
}: {
    readonly token: Promise<null | string>;
}) {
    const [token, setToken] = useState<null | string>();
    const expire = () => setToken(null);
    return (
        <>
            <AddressReader onRead={setToken} value={addressToken} />
            {token === null ? (
                <ResetLinkExpired />
            ) : (
                <ResetPasswordForm onExpired={expire} token={token} />
            )}
        </>
    );
}
