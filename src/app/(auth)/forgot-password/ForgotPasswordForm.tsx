'use client';

import { AuthCard } from '~/app/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/(auth)/_components/AuthLink';
import {
    EmailRequestForm,
    useEmailRequest,
} from '~/app/(auth)/_components/EmailRequestForm';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { Letter, LetterState } from '~/components/objects';
import { EmailLink } from '~/lib/auth/EmailLink';
import { routes } from '~/lib/site/routes';

export function ForgotPasswordForm({
    onSent,
}: {
    readonly onSent: () => void;
}) {
    const request = useEmailRequest(EmailLink.PasswordReset, onSent);
    return (
        <AuthCard
            footer={
                <AuthLink href={routes.auth.login}>Back to sign in</AuthLink>
            }
            heading={{ before: 'Forgot', emphasis: 'password?' }}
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
            <p className="object-card__lead">
                Enter your email and we&apos;ll send you a reset link.
            </p>
            <EmailRequestForm
                label="Send reset link"
                pendingLabel="Sending…"
                request={request}
            />
        </AuthCard>
    );
}
