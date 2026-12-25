'use client';

import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '~/components/ui/button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { authClient } from '~/lib/auth/client';
import { EmailLink, emailLinkSentText } from '~/lib/auth/EmailLink';
import { useAuthErrorText } from '~/lib/auth/useAuthErrorText';
import { useMailLinkPath } from '~/lib/i18n/useMailLinkPath';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';

export function DeleteAccountDialog() {
    const t = useTranslations('profile.account.deletion');
    const authErrorText = useAuthErrorText();
    const mailLinkPath = useMailLinkPath();
    const common = useText('common');
    const requestAccountDeletion = async () => {
        const result = await authClient.deleteUser({
            callbackURL: mailLinkPath(routes.home),
        });
        if (result.error) {
            toast.error(authErrorText(result.error, t('failed')));
            return;
        }
        toast.success(emailLinkSentText(common, EmailLink.AccountDeletion));
    };
    return (
        <ConfirmDialog
            confirmLabel={t('sendLink')}
            description={t('dialogDescription')}
            onConfirm={() => void requestAccountDeletion()}
            title={t('dialogTitle')}
        >
            <Button
                className={'app-profile__delete-account'}
                size="sm"
                type="button"
                variant="destructive"
            >
                {t('title')}
            </Button>
        </ConfirmDialog>
    );
}
