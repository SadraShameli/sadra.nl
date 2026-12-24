import type { BetterAuthOptions } from 'better-auth';

const MIN_PASSWORD_LENGTH = 12;

export type PasswordResetSender = (
    to: string,
    url: string,
    request: Request | undefined,
) => Promise<void>;

export function authEmailAndPasswordOptions(
    sendPasswordReset: PasswordResetSender,
) {
    return {
        enabled: true,
        minPasswordLength: MIN_PASSWORD_LENGTH,
        requireEmailVerification: true,
        revokeSessionsOnPasswordReset: true,
        sendResetPassword: async ({ url, user }, request) => {
            await sendPasswordReset(user.email, url, request);
        },
    } satisfies BetterAuthOptions['emailAndPassword'];
}
