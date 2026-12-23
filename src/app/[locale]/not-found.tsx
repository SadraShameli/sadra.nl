import { SiteChrome } from '~/app/[locale]/(app)/_components/SiteChrome';
import { StatusCode, StatusScreen } from '~/components/StatusScreen';
import { serverText } from '~/lib/i18n/serverText';

export default async function NotFound() {
    const { t } = await serverText('site.notFound');
    return (
        <SiteChrome>
            <StatusScreen
                code={StatusCode.NotFound}
                lead={t('lead')}
                title={t('title')}
            />
        </SiteChrome>
    );
}
