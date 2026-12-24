'use client';

import { useTranslations } from 'next-intl';

import { AuthCard } from '~/app/[locale]/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/[locale]/(auth)/_components/AuthLink';
import { withCurrentCallbackUrl } from '~/app/[locale]/(auth)/_components/callbackLinks';
import {
    EmailRequestForm,
    useEmailRequest,
} from '~/app/[locale]/(auth)/_components/EmailRequestForm';
import { ObjectCardNotice } from '~/components/ObjectCardNotice';
import { Letter, LetterState } from '~/components/objects';
import { EmailLink, emailLinkLifetimeText } from '~/lib/auth/EmailLink';
import { useRouter } from '~/lib/i18n/navigation';
import { useLocaleFormat } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';

export function EmailLinkForm() {
    const t = useTranslations('auth');
    const format = useLocaleFormat();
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
                    {t('emailLink.usePassword')}
                </AuthLink>
            }
            heading="emailLink"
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
                {t('emailLink.lead', {
                    lifetime: emailLinkLifetimeText(format, EmailLink.SignIn),
                })}
            </p>
            <EmailRequestForm
                label={t('emailLink.submit')}
                pendingLabel={t('sendLink.sendingLink')}
                request={request}
            />
        </AuthCard>
    );
}
