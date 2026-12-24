import { authClient } from '~/lib/auth/client';
import { EmailLink } from '~/lib/auth/EmailLink';
import { currentCallbackUrl } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';

import { withCurrentCallbackUrl } from './callbackLinks';
import { type PendingLink, savePendingEmail } from './pendingEmail';

const SEND_FAILED_TEXT = 'Could not send link.';

export async function sendEmailLink(
    link: PendingLink,
    email: string,
): Promise<null | string> {
    const { error } = await requestEmail(link, email);
    if (error) return error.message ?? SEND_FAILED_TEXT;
    savePendingEmail({ email, link, sentAt: Date.now() });
    return null;
}

function requestEmail(link: PendingLink, email: string) {
    switch (link) {
        case EmailLink.PasswordReset: {
            return authClient.requestPasswordReset({
                email,
                redirectTo: withCurrentCallbackUrl(routes.auth.resetPassword),
            });
        }
        case EmailLink.SignIn: {
            return authClient.signIn.magicLink({
                callbackURL: currentCallbackUrl(),
                email,
                errorCallbackURL: withCurrentCallbackUrl(routes.auth.error),
            });
        }
        case EmailLink.Verification: {
            return authClient.sendVerificationEmail({
                callbackURL: currentCallbackUrl(),
                email,
            });
        }
    }
}
