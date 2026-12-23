import type { BetterAuthOptions } from 'better-auth';

import { EMAIL_LINK_LIFETIME_SECONDS, EmailLink } from '~/lib/auth/EmailLink';

export interface AccountEmailSender {
    confirmAccountDeletion(
        to: string,
        url: string,
        request: Request | undefined,
    ): Promise<void>;
    confirmEmailChange(
        to: string,
        newEmail: string,
        url: string,
        request: Request | undefined,
    ): Promise<void>;
}

export function authUserOptions(sender: AccountEmailSender) {
    return {
        changeEmail: {
            enabled: true,
            sendChangeEmailConfirmation: async (
                { newEmail, url, user },
                request,
            ) => {
                await sender.confirmEmailChange(
                    user.email,
                    newEmail,
                    url,
                    request,
                );
            },
        },
        deleteUser: {
            deleteTokenExpiresIn:
                EMAIL_LINK_LIFETIME_SECONDS[EmailLink.AccountDeletion],
            enabled: true,
            sendDeleteAccountVerification: async ({ url, user }, request) => {
                await sender.confirmAccountDeletion(user.email, url, request);
            },
        },
    } satisfies BetterAuthOptions['user'];
}
