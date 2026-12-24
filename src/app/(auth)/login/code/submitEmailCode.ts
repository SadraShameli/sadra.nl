import { type PendingEmail } from '~/app/(auth)/_components/pendingEmail';
import { authClient } from '~/lib/auth/client';
import { EmailLink } from '~/lib/auth/EmailLink';

const REJECTED_CODE_TEXT =
    'That code is wrong or no longer valid. Check it or send a new one.';
const CHECK_FAILED_TEXT = 'We could not check that code. Please try again.';

const REJECTED_CODES: ReadonlySet<string | undefined> = new Set([
    'INVALID_OTP',
    'OTP_EXPIRED',
    'TOO_MANY_ATTEMPTS',
]);

export async function submitEmailCode(
    { email, link }: PendingEmail,
    otp: string,
): Promise<null | string> {
    const { error } = await (link === EmailLink.Verification
        ? authClient.emailOtp.verifyEmail({ email, otp })
        : authClient.signIn.emailOtp({ email, otp }));
    if (!error) return null;
    return REJECTED_CODES.has(error.code)
        ? REJECTED_CODE_TEXT
        : (error.message ?? CHECK_FAILED_TEXT);
}
