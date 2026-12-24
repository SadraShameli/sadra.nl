'use client';

import { useRouter } from 'next/navigation';

import { AuthCard } from '~/app/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/(auth)/_components/AuthLink';
import { withCurrentCallbackUrl } from '~/app/(auth)/_components/callbackLinks';
import {
    EmailRequestForm,
    useEmailRequest,
} from '~/app/(auth)/_components/EmailRequestForm';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { Letter, LetterState } from '~/components/objects';
import { EmailLink, emailLinkLifetimeText } from '~/lib/auth/EmailLink';
import { routes } from '~/lib/site/routes';

export function EmailLinkForm() {
    const router = useRouter();
    const request = useEmailRequest(EmailLink.SignIn, () =>
        router.push(
            withCurrentCallbackUrl(routes.auth.verifyRequest, {
                link: EmailLink.SignIn,
            }),
        ),
    );
    return (
        <AuthCard
            footer={
                <AuthLink href={routes.auth.login}>
                    Use a password instead
                </AuthLink>
            }
            heading={{ before: 'Sign in by', emphasis: 'email.' }}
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
                We email you a link that signs you in. It works for{' '}
                {emailLinkLifetimeText(EmailLink.SignIn)}.
            </p>
            <EmailRequestForm
                label="Email me a sign-in link"
                pendingLabel="Sending link…"
                request={request}
            />
        </AuthCard>
    );
}
