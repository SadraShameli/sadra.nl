'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { AddressReader } from '~/app/[locale]/(auth)/_components/AddressReader';
import { AuthCard } from '~/app/[locale]/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/[locale]/(auth)/_components/AuthLink';
import { BackToLogin } from '~/app/[locale]/(auth)/_components/BackToLogin';
import {
    EmailRequestForm,
    useEmailRequest,
} from '~/app/[locale]/(auth)/_components/EmailRequestForm';
import {
    type PendingEmail,
    usePendingEmail,
} from '~/app/[locale]/(auth)/_components/pendingEmail';
import { SentLinkCard } from '~/app/[locale]/(auth)/_components/SentLinkCard';
import { TabTitle } from '~/app/[locale]/(auth)/_components/TabTitle';
import { Letter, LetterState } from '~/components/objects';
import { EmailLink } from '~/lib/auth/EmailLink';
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
    const [readLink, setReadLink] = useState<SentLink>();
    const storedEmail = usePendingEmail(SENT_LINKS);
    const link = readLink ?? sentLinkOf(storedEmail?.link);
    return (
        <>
            <AddressReader onRead={setReadLink} value={addressLink} />
            {link === undefined || storedEmail === undefined ? null : (
                <KnownLink link={link} storedEmail={storedEmail} />
            )}
        </>
    );
}

function KnownLink({
    link,
    storedEmail,
}: {
    readonly link: SentLink;
    readonly storedEmail: null | PendingEmail;
}) {
    return storedEmail?.link === link ? (
        <SentLinkCard
            footer={<SentLinkFooter link={link} />}
            key={storedEmail.link}
            pendingEmail={storedEmail}
        />
    ) : (
        <NewLinkCard link={link} />
    );
}

function NewLinkCard({ link }: { readonly link: SentLink }) {
    const t = useTranslations('auth');
    const request = useEmailRequest(link);
    const { refusals } = request.attempt;
    return (
        <AuthCard
            footer={<BackToLogin />}
            heading="newLink"
            object={
                <Letter
                    email={request.email}
                    refusals={refusals}
                    state={LetterState.Open}
                />
            }
            refusals={refusals}
        >
            <TabTitle heading="newLink" />
            <p className="object-card__lead">{t(`newLink.lead.${link}`)}</p>
            <EmailRequestForm
                label={t('newLink.submit')}
                pendingLabel={t('sendLink.sendingLink')}
                request={request}
            />
        </AuthCard>
    );
}

function SentLinkFooter({ link }: { readonly link: SentLink }) {
    const t = useTranslations('auth');
    return (
        <>
            <span>
                {t.rich('sentLink.retryOrCode', {
                    link: (chunks) => (
                        <AuthLink href={routes.auth.code}>{chunks}</AuthLink>
                    ),
                })}
            </span>
            {link === EmailLink.Verification ? (
                <span>
                    {t.rich('signup.haveAccount', {
                        link: (chunks) => (
                            <AuthLink href={routes.auth.login}>
                                {chunks}
                            </AuthLink>
                        ),
                    })}
                </span>
            ) : null}
        </>
    );
}

function sentLinkOf(link: EmailLink | undefined): SentLink | undefined {
    return SENT_LINKS.find((sentLink) => sentLink === link);
}
