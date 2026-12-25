import { PageCrumb } from '~/app/[locale]/(dashboard)/_components/PageCrumb';
import { DashboardPage } from '~/components/dashboard';
import { Button } from '~/components/ui/button';
import { Link } from '~/lib/i18n/navigation';
import { serverText } from '~/lib/i18n/serverText';
import { routes } from '~/lib/site/routes';

export { notFoundMetadata as generateMetadata } from '~/lib/site/notFoundMetadata';

export default async function DashboardNotFound() {
    const { t } = await serverText('profile.shell.notFound');
    return (
        <DashboardPage description={t('description')} title={t('title')}>
            <PageCrumb name={t('title')} />
            <Button asChild>
                <Link href={routes.profile.index}>{t('toOverview')}</Link>
            </Button>
        </DashboardPage>
    );
}
