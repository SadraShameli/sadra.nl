import 'server-only';
import { type Metadata } from 'next';

import { serverText } from '~/lib/i18n/serverText';

export async function notFoundMetadata(): Promise<Metadata> {
    const { t } = await serverText('profile.shell.notFound');
    return { robots: { follow: false, index: false }, title: t('title') };
}
