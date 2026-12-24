'use client';

import { useTranslations } from 'next-intl';

import { AuthCard } from '~/app/[locale]/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/[locale]/(auth)/_components/AuthLink';
import {
    EmailRequestForm,
    useEmailRequest,
} from '~/app/[locale]/(auth)/_components/EmailRequestForm';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { Letter, LetterState } from '~/components/objects';
import { EmailLink } from '~/lib/auth/EmailLink';
import { routes } from '~/lib/site/routes';

export function ForgotPasswordForm({
    onSent,
}: {
    readonly onSent: () => void;
}) {
    const t = useTranslations('auth');
    const request = useEmailRequest(EmailLink.PasswordReset, onSent);
    return (
        <AuthCard
            footer={
                <AuthLink href={routes.auth.login}>
                    {t('backToSignIn')}
                </AuthLink>
            }
            heading="forgotPassword"
            object={
                <Letter
                    email={request.email}
                    refusals={request.attempt.refusals}
                    state={LetterState.Open}
                />
            }
            refusals={request.attempt.refusals}
        >
            <ObjectCardNotice>{request.attempt.failure}</ObjectCardNotice>
            <p className="object-card__lead">{t('forgotPassword.intro')}</p>
            <EmailRequestForm
                label={t('forgotPassword.submit')}
                pendingLabel={t('sendLink.sending')}
                request={request}
            />
        </AuthCard>
    );
}
