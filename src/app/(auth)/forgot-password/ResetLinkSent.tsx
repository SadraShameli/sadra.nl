'use client';

import { RotateCw } from 'lucide-react';

import { AuthCard } from '~/app/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/(auth)/_components/AuthLink';
import { usePendingEmail } from '~/app/(auth)/_components/pendingEmail';
import { ResendButton } from '~/app/(auth)/_components/ResendButton';
import { useAuthAttempt } from '~/app/(auth)/_components/useAuthAttempt';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { Letter, LetterState } from '~/components/objects';
import { Button } from '~/components/ui/button';
import { EmailLink } from '~/lib/auth/EmailLink';
import { routes } from '~/lib/site/routes';

export function ResetLinkSent() {
    const pendingEmail = usePendingEmail([EmailLink.PasswordReset]);
    const attempt = useAuthAttempt();
    return (
        <AuthCard
            footer={
                <AuthLink href={routes.auth.login}>Back to sign in</AuthLink>
            }
            heading={{ before: 'Check your', emphasis: 'email.' }}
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
                If an account exists for that email, a reset link has been sent.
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
                        Send it again
                    </AuthLink>
                </Button>
            )}
        </AuthCard>
    );
}
