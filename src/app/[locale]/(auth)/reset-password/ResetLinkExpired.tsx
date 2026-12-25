import { useTranslations } from 'next-intl';

import { AuthCard } from '~/app/[locale]/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/[locale]/(auth)/_components/AuthLink';
import { BackToLogin } from '~/app/[locale]/(auth)/_components/BackToLogin';
import { Letter, LetterState } from '~/components/objects';
import { Button } from '~/components/ui/button';
import { EmailLink } from '~/lib/auth/EmailLink';
import { routes } from '~/lib/site/routes';

export function ResetLinkExpired() {
    const t = useTranslations('auth');
    return (
        <AuthCard
            footer={<BackToLogin />}
            heading="linkExpired"
            object={<Letter state={LetterState.Broken} />}
        >
            <p className="object-card__lead" role="alert">
                {t(`authError.expiredLink.${EmailLink.PasswordReset}`)}
            </p>
            <Button asChild>
                <AuthLink href={routes.auth.forgotPassword}>
                    {t('requestNewLink')}
                </AuthLink>
            </Button>
        </AuthCard>
    );
}
