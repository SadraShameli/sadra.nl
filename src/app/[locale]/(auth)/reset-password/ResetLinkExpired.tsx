import { useTranslations } from 'next-intl';

import { AuthCard } from '~/app/[locale]/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/[locale]/(auth)/_components/AuthLink';
import { Letter, LetterState } from '~/components/objects';
import { EmailLink } from '~/lib/auth/EmailLink';
import { routes } from '~/lib/site/routes';

import { RequestNewLink } from './RequestNewLink';

export function ResetLinkExpired() {
    const t = useTranslations('auth');
    return (
        <AuthCard
            footer={
                <AuthLink href={routes.auth.login}>
                    {t('backToSignIn')}
                </AuthLink>
            }
            heading="linkExpired"
            object={<Letter state={LetterState.Broken} />}
        >
            <p className="object-card__lead" role="alert">
                {t(`authError.expiredLink.${EmailLink.PasswordReset}`)}
            </p>
            <RequestNewLink />
        </AuthCard>
    );
}
