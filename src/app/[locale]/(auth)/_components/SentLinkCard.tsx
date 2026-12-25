'use client';

import { secondsToMilliseconds } from 'date-fns';
import { Mail } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { Letter, LetterState } from '~/components/objects';
import {
    EMAIL_LINK_LIFETIME_SECONDS,
    emailLinkLifetimeText,
} from '~/lib/auth/EmailLink';
import { useLocaleFormat } from '~/lib/i18n/useText';

import { AuthCard } from './AuthCard';
import { BackToLogin } from './BackToLogin';
import { Countdown } from './Countdown';
import { type PendingEmail } from './pendingEmail';
import { ResendButton } from './ResendButton';
import { SentAddress } from './SentAddress';
import { TabTitle } from './TabTitle';
import { useAuthAttempt } from './useAuthAttempt';
import { useSecondsLeft } from './useSecondsLeft';

export function SentLinkCard({
    footer,
    pendingEmail,
}: {
    readonly footer: ReactNode;
    readonly pendingEmail: PendingEmail;
}) {
    const t = useTranslations('auth');
    const format = useLocaleFormat();
    const attempt = useAuthAttempt();
    const { email, link, sentAt } = pendingEmail;
    const secondsLeft = useSecondsLeft(
        sentAt + secondsToMilliseconds(EMAIL_LINK_LIFETIME_SECONDS[link]),
    );
    const isExpired = secondsLeft === 0;
    const heading = isExpired ? 'linkExpired' : 'checkEmail';
    return (
        <AuthCard
            footer={isExpired ? <BackToLogin /> : footer}
            heading={heading}
            object={
                <Letter
                    email={email}
                    refusals={attempt.refusals}
                    state={isExpired ? LetterState.Broken : LetterState.Sealed}
                />
            }
            refusals={attempt.refusals}
        >
            <TabTitle heading={heading} />
            <p className="object-card__lead" role="status">
                {isExpired
                    ? t('sentLink.expired', {
                          lifetime: emailLinkLifetimeText(format, link),
                      })
                    : t(`sentLink.lead.${link}`)}
            </p>
            <div className="app-auth__sent">
                <Mail aria-hidden />
                <SentAddress email={email} />
                {isExpired || secondsLeft === null ? null : (
                    <Countdown seconds={secondsLeft} />
                )}
            </div>
            <ObjectCardNotice>{attempt.failure}</ObjectCardNotice>
            <ResendButton
                onFailure={attempt.refuse}
                onSend={attempt.reset}
                pendingEmail={pendingEmail}
            />
        </AuthCard>
    );
}
