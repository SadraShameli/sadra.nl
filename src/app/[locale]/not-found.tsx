import { SiteChrome } from '~/app/[locale]/(app)/_components/SiteChrome';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { Compass } from '~/components/objects';
import { StatusCode, StatusScreen } from '~/components/StatusScreen';
import { serverText } from '~/lib/i18n/serverText';

export { notFoundMetadata as generateMetadata } from '~/lib/site/notFoundMetadata';

export default async function NotFound() {
    const { t } = await serverText('site.notFound');
    return (
        <NavigationBlockerProvider>
            <SiteChrome>
                <StatusScreen
                    code={StatusCode.NotFound}
                    heading={{
                        before: t('heading.before'),
                        emphasis: t('heading.emphasis'),
                    }}
                    lead={t('lead')}
                    object={<Compass />}
                />
            </SiteChrome>
        </NavigationBlockerProvider>
    );
}
