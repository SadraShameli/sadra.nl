import type { BetterAuthOptions } from 'better-auth';

import { EMAIL_LINK_LIFETIME_SECONDS, EmailLink } from '~/lib/auth/EmailLink';
import { PASSWORD_LENGTH } from '~/lib/auth/passwordLength';
import { ROLE } from '~/lib/auth/roles';

export type PasswordResetSender = (
    to: string,
    url: string,
    request: Request | undefined,
) => Promise<void>;

export function authEmailAndPasswordOptions(
    sendPasswordReset: PasswordResetSender,
) {
    return {
        customSyntheticUser: ({ coreFields, id }) => ({
            ...coreFields,
            id,
            role: ROLE.USER,
        }),
        enabled: true,
        maxPasswordLength: PASSWORD_LENGTH.max,
        minPasswordLength: PASSWORD_LENGTH.min,
        requireEmailVerification: true,
        resetPasswordTokenExpiresIn:
            EMAIL_LINK_LIFETIME_SECONDS[EmailLink.PasswordReset],
        revokeSessionsOnPasswordReset: true,
        sendResetPassword: async ({ url, user }, request) => {
            await sendPasswordReset(user.email, url, request);
        },
    } satisfies BetterAuthOptions['emailAndPassword'];
}
