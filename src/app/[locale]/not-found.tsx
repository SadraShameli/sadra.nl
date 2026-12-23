import { StatusCode, StatusScreen } from '~/components/StatusScreen';
import { serverText } from '~/lib/i18n/serverText';

export default async function NotFound() {
    const { t } = await serverText('site.notFound');
    return (
        <StatusScreen
            code={StatusCode.NotFound}
            lead={t('lead')}
            title={t('title')}
        />
    );
}
