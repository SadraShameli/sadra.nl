'use client';

import { useTranslations } from 'next-intl';
import { startTransition, useState } from 'react';

import { AddressReader } from '~/app/[locale]/(auth)/_components/AddressReader';
import { BackToLogin } from '~/app/[locale]/(auth)/_components/BackToLogin';
import { withCurrentCallbackUrl } from '~/app/[locale]/(auth)/_components/callbackLinks';
import {
    type PendingLink,
    usePendingEmail,
} from '~/app/[locale]/(auth)/_components/pendingEmail';
import { SentLinkCard } from '~/app/[locale]/(auth)/_components/SentLinkCard';
import { EmailLink } from '~/lib/auth/EmailLink';
import { useRouter } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';

import { ForgotPasswordForm } from './ForgotPasswordForm';

const RESET_LINKS: readonly PendingLink[] = [EmailLink.PasswordReset];

export function ForgotPasswordScreen({
    isSent: addressIsSent,
}: {
    readonly isSent: Promise<boolean>;
}) {
    const t = useTranslations('auth');
    const router = useRouter();
    const pendingEmail = usePendingEmail(RESET_LINKS);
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
            {isSent && pendingEmail ? (
                <SentLinkCard
                    footer={
                        <>
                            <span>{t('sentLink.retry')}</span>
                            <BackToLogin />
                        </>
                    }
                    pendingEmail={pendingEmail}
                />
            ) : (
                <ForgotPasswordForm onSent={showSent} />
            )}
        </>
    );
}
