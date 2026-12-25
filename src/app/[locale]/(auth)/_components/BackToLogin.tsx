import { useTranslations } from 'next-intl';

import { routes } from '~/lib/site/routes';

import { AuthLink } from './AuthLink';

export function BackToLogin(properties: object) {
    const t = useTranslations('auth');
    return (
        <AuthLink {...properties} href={routes.auth.login}>
            {t('backToSignIn')}
        </AuthLink>
    );
}
