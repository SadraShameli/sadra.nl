'use client';

import { secondsToMilliseconds } from 'date-fns';
import { Mail } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { AddressReader } from '~/app/[locale]/(auth)/_components/AddressReader';
import { AuthCard } from '~/app/[locale]/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/[locale]/(auth)/_components/AuthLink';
import { Countdown } from '~/app/[locale]/(auth)/_components/Countdown';
import {
    EmailRequestForm,
    useEmailRequest,
} from '~/app/[locale]/(auth)/_components/EmailRequestForm';
import {
    type PendingEmail,
    usePendingEmail,
} from '~/app/[locale]/(auth)/_components/pendingEmail';
import { ResendButton } from '~/app/[locale]/(auth)/_components/ResendButton';
import { useSecondsLeft } from '~/app/[locale]/(auth)/_components/useSecondsLeft';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { Letter, LetterState } from '~/components/objects';
import { EMAIL_LINK_LIFETIME_SECONDS, EmailLink } from '~/lib/auth/EmailLink';
import { type MessageKey } from '~/lib/i18n/Translator';
import { routes } from '~/lib/site/routes';

export type SentLink = EmailLink.SignIn | EmailLink.Verification;

const SENT_LINKS: readonly SentLink[] = [
    EmailLink.SignIn,
    EmailLink.Verification,
];

export function LinkSent({
    link: addressLink,
}: {
    readonly link: Promise<SentLink>;
}) {
    const t = useTranslations('auth');
    const lead = useTranslations('auth.verifyRequest.lead');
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
                        {t('backToSignIn')}
                    </AuthLink>
                ) : (
                    <>
                        {t.rich('verifyRequest.retry', {
                            link: (chunks) => (
                                <AuthLink href={routes.auth.code}>
                                    {chunks}
                                </AuthLink>
                            ),
                        })}
                    </>
                )
            }
            heading="checkEmail"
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
                {lead(leadKey(link, pendingEmail, isExpired))}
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
                    label={t('verifyRequest.submit')}
                    pendingLabel={t('sendLink.sendingLink')}
                    request={request}
                />
            ) : null}
        </AuthCard>
    );
}

function leadKey(
    link: SentLink | undefined,
    pendingEmail: null | PendingEmail | undefined,
    isExpired: boolean,
): MessageKey<'auth.verifyRequest.lead'> {
    if (link === undefined || pendingEmail === undefined) {
        return 'sent';
    }
    if (pendingEmail === null) return `request.${link}`;
    return isExpired ? 'expired' : `sentLink.${link}`;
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
