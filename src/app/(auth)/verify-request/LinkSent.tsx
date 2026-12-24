'use client';

import { secondsToMilliseconds } from 'date-fns';
import { Mail } from 'lucide-react';
import { useState } from 'react';

import { AddressReader } from '~/app/(auth)/_components/AddressReader';
import { AuthCard } from '~/app/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/(auth)/_components/AuthLink';
import { Countdown } from '~/app/(auth)/_components/Countdown';
import {
    EmailRequestForm,
    useEmailRequest,
} from '~/app/(auth)/_components/EmailRequestForm';
import {
    type PendingEmail,
    usePendingEmail,
} from '~/app/(auth)/_components/pendingEmail';
import { ResendButton } from '~/app/(auth)/_components/ResendButton';
import { useSecondsLeft } from '~/app/(auth)/_components/useSecondsLeft';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { Letter, LetterState } from '~/components/objects';
import { EMAIL_LINK_LIFETIME_SECONDS, EmailLink } from '~/lib/auth/EmailLink';
import { routes } from '~/lib/site/routes';

export type SentLink = EmailLink.SignIn | EmailLink.Verification;

const LINK_SENT_TEXT = "We've sent you a link. Click it to continue.";

const SENT_TEXT: Readonly<Record<SentLink, string>> = {
    [EmailLink.SignIn]: "We've sent you a sign-in link. Click it to continue.",
    [EmailLink.Verification]:
        "We've sent you a verification link. Click it to continue.",
};

const REQUEST_TEXT: Readonly<Record<SentLink, string>> = {
    [EmailLink.SignIn]:
        "Enter your email and we'll send you a new sign-in link.",
    [EmailLink.Verification]:
        "Enter your email and we'll send you a new verification link.",
};

const EXPIRED_TEXT = 'This link has expired. Send it again to get a new one.';

const SENT_LINKS: readonly SentLink[] = [
    EmailLink.SignIn,
    EmailLink.Verification,
];

export function LinkSent({
    link: addressLink,
}: {
    readonly link: Promise<SentLink>;
}) {
    const [readLink, setReadLink] = useState<SentLink>();
    const storedEmail = usePendingEmail(SENT_LINKS);
    const link = readLink ?? sentLinkOf(storedEmail?.link);
    const pendingEmail = pendingEmailFor(link, storedEmail);
    const secondsLeft = useSecondsLeft(
        pendingEmail
            ? pendingEmail.sentAt +
                  secondsToMilliseconds(
                      EMAIL_LINK_LIFETIME_SECONDS[pendingEmail.link],
                  )
            : null,
    );
    const request = useEmailRequest(link ?? EmailLink.SignIn);
    const { attempt } = request;
    const isExpired = secondsLeft === 0;
    return (
        <AuthCard
            footer={
                pendingEmail === null ? (
                    <AuthLink href={routes.auth.login}>
                        Back to sign in
                    </AuthLink>
                ) : (
                    <>
                        Didn&apos;t get it? Check spam or{' '}
                        <AuthLink href={routes.auth.code}>
                            enter a code
                        </AuthLink>
                    </>
                )
            }
            heading={{ before: 'Check your', emphasis: 'email.' }}
            object={
                <Letter
                    email={pendingEmail?.email ?? request.email}
                    refusals={attempt.refusals}
                    state={isExpired ? LetterState.Broken : LetterState.Sealed}
                />
            }
            refusals={attempt.refusals}
        >
            <AddressReader onRead={setReadLink} value={addressLink} />
            <ObjectCardNotice>{attempt.failure}</ObjectCardNotice>
            <p className="object-card__lead" role="status">
                {leadText(link, pendingEmail, isExpired)}
            </p>
            {pendingEmail && secondsLeft !== null ? (
                <>
                    <div className="app-auth__sent">
                        <Mail aria-hidden />
                        <span>{pendingEmail.email}</span>
                        <Countdown seconds={secondsLeft} />
                    </div>
                    <ResendButton
                        onFailure={attempt.refuse}
                        onSend={attempt.reset}
                        pendingEmail={pendingEmail}
                    />
                </>
            ) : null}
            {pendingEmail === null ? (
                <EmailRequestForm
                    label="Send a new link"
                    pendingLabel="Sending link…"
                    request={request}
                />
            ) : null}
        </AuthCard>
    );
}

function leadText(
    link: SentLink | undefined,
    pendingEmail: null | PendingEmail | undefined,
    isExpired: boolean,
): string {
    if (link === undefined || pendingEmail === undefined) return LINK_SENT_TEXT;
    if (pendingEmail === null) return REQUEST_TEXT[link];
    return isExpired ? EXPIRED_TEXT : SENT_TEXT[link];
}

function pendingEmailFor(
    link: SentLink | undefined,
    storedEmail: null | PendingEmail | undefined,
): null | PendingEmail | undefined {
    if (link === undefined || storedEmail === undefined) return undefined;
    return storedEmail?.link === link ? storedEmail : null;
}

function sentLinkOf(link: EmailLink | undefined): SentLink | undefined {
    return SENT_LINKS.find((sentLink) => sentLink === link);
}
