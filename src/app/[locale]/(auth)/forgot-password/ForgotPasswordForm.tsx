'use client';

import { useTranslations } from 'next-intl';

import { AuthCard } from '~/app/[locale]/(auth)/_components/AuthCard';
import { BackToLogin } from '~/app/[locale]/(auth)/_components/BackToLogin';
import {
    EmailRequestForm,
    useEmailRequest,
} from '~/app/[locale]/(auth)/_components/EmailRequestForm';
import { Letter, LetterState } from '~/components/objects';
import { EmailLink } from '~/lib/auth/EmailLink';

export function ForgotPasswordForm({
    onSent,
}: {
    readonly onSent: () => void;
}) {
    const t = useTranslations('auth');
    const request = useEmailRequest(EmailLink.PasswordReset, onSent);
    return (
        <AuthCard
            footer={<BackToLogin />}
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
            <p className="object-card__lead">{t('forgotPassword.intro')}</p>
            <EmailRequestForm
                label={t('forgotPassword.submit')}
                pendingLabel={t('sendLink.sending')}
                request={request}
            />
        </AuthCard>
    );
}
