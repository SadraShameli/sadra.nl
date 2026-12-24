'use client';

import { RotateCw } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { AuthCard } from '~/app/[locale]/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/[locale]/(auth)/_components/AuthLink';
import { usePendingEmail } from '~/app/[locale]/(auth)/_components/pendingEmail';
import { ResendButton } from '~/app/[locale]/(auth)/_components/ResendButton';
import { useAuthAttempt } from '~/app/[locale]/(auth)/_components/useAuthAttempt';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { Letter, LetterState } from '~/components/objects';
import { Button } from '~/components/ui/button';
import { EmailLink } from '~/lib/auth/EmailLink';
import { routes } from '~/lib/site/routes';

export function ResetLinkSent() {
    const t = useTranslations('auth');
    const pendingEmail = usePendingEmail([EmailLink.PasswordReset]);
    const attempt = useAuthAttempt();
    return (
        <AuthCard
            footer={
                <AuthLink href={routes.auth.login}>
                    {t('backToSignIn')}
                </AuthLink>
            }
            heading="checkEmail"
            object={
                <Letter
                    email={pendingEmail?.email}
                    refusals={attempt.refusals}
                    state={LetterState.Sealed}
                />
            }
            refusals={attempt.refusals}
        >
            <ObjectCardNotice>{attempt.failure}</ObjectCardNotice>
            <p className="object-card__lead" role="status">
                {t('forgotPassword.sent')}
            </p>
            {pendingEmail ? (
                <ResendButton
                    onFailure={attempt.refuse}
                    onSend={attempt.reset}
                    pendingEmail={pendingEmail}
                />
            ) : (
                <Button asChild variant="outline">
                    <AuthLink href={routes.auth.forgotPassword}>
                        <RotateCw aria-hidden />
                        {t('sendLink.again')}
                    </AuthLink>
                </Button>
            )}
        </AuthCard>
    );
}
