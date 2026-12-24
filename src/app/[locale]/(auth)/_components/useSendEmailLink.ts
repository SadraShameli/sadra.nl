'use client';

import { useTranslations } from 'next-intl';

import { authClient } from '~/lib/auth/client';
import { EmailLink } from '~/lib/auth/EmailLink';
import { useAuthErrorText } from '~/lib/auth/useAuthErrorText';
import { useMailLinkPath } from '~/lib/i18n/useMailLinkPath';
import { currentCallbackUrl } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';

import { withCurrentCallbackUrl } from './callbackLinks';
import { type PendingLink, savePendingEmail } from './pendingEmail';

type EmailLinkSender = (
    link: PendingLink,
    email: string,
) => Promise<null | string>;

type MailLinkPath = ReturnType<typeof useMailLinkPath>;

export function useSendEmailLink(): EmailLinkSender {
    const t = useTranslations('auth.sendLink');
    const authErrorText = useAuthErrorText();
    const mailLinkPath = useMailLinkPath();
    return async (link, email) => {
        const { error } = await requestEmail(link, email, mailLinkPath);
        if (error) return authErrorText(error, t('failed'));
        savePendingEmail({ email, link, sentAt: Date.now() });
        return null;
    };
}

function requestEmail(
    link: PendingLink,
    email: string,
    mailLinkPath: MailLinkPath,
) {
    switch (link) {
        case EmailLink.PasswordReset: {
            return authClient.requestPasswordReset({
                email,
                redirectTo: mailLinkPath(
                    withCurrentCallbackUrl(routes.auth.resetPassword),
                ),
            });
        }
        case EmailLink.SignIn: {
            return authClient.signIn.magicLink({
                callbackURL: mailLinkPath(currentCallbackUrl()),
                email,
                errorCallbackURL: mailLinkPath(
                    withCurrentCallbackUrl(routes.auth.error),
                ),
            });
        }
        case EmailLink.Verification: {
            return authClient.sendVerificationEmail({
                callbackURL: mailLinkPath(currentCallbackUrl()),
                email,
            });
        }
    }
}
