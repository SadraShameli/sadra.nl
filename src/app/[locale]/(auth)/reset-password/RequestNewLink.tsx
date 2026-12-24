import { useTranslations } from 'next-intl';

import { AuthLink } from '~/app/[locale]/(auth)/_components/AuthLink';
import { Button } from '~/components/ui/button';
import { routes } from '~/lib/site/routes';

export function RequestNewLink() {
    const t = useTranslations('auth');
    return (
        <Button asChild>
            <AuthLink href={routes.auth.forgotPassword}>
                {t('requestNewLink')}
            </AuthLink>
        </Button>
    );
}
