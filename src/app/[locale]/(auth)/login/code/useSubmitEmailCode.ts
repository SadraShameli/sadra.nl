'use client';

import { useTranslations } from 'next-intl';

import { type PendingEmail } from '~/app/[locale]/(auth)/_components/pendingEmail';
import { authClient } from '~/lib/auth/client';
import { EmailLink } from '~/lib/auth/EmailLink';
import { useAuthErrorText } from '~/lib/auth/useAuthErrorText';

const REJECTED_CODES: ReadonlySet<string | undefined> = new Set([
    'INVALID_OTP',
    'OTP_EXPIRED',
    'TOO_MANY_ATTEMPTS',
]);

type EmailCodeSubmitter = (
    pendingEmail: PendingEmail,
    otp: string,
) => Promise<null | string>;

export function useSubmitEmailCode(): EmailCodeSubmitter {
    const t = useTranslations('auth.code');
    const authErrorText = useAuthErrorText();
    return async ({ email, link }, otp) => {
        const { error } = await (link === EmailLink.Verification
            ? authClient.emailOtp.verifyEmail({ email, otp })
            : authClient.signIn.emailOtp({ email, otp }));
        if (!error) return null;
        return REJECTED_CODES.has(error.code)
            ? t('rejected')
            : authErrorText(error, t('checkFailed'));
    };
}
