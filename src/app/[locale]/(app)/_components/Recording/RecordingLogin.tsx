import { useTranslations } from 'next-intl';

import { BlockableLink } from '~/components/NavigationBlocker';
import { Button } from '~/components/ui/button';
import { loginRedirectFor } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';

import { RecordingCard } from './RecordingCard';

export function RecordingLogin() {
    const t = useTranslations('sensorHub.player');
    return (
        <RecordingCard>
            <p className="m-0 type-body text-ink-soft">{t('loginNeeded')}</p>
            <Button asChild className="self-start">
                <BlockableLink href={loginRedirectFor(routes.home)}>
                    {t('logIn')}
                </BlockableLink>
            </Button>
        </RecordingCard>
    );
}
