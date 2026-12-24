import { type Metadata } from 'next';

import { serverText } from '~/lib/i18n/serverText';

import { AccountingSection, accountingSectionPage } from './AccountingSection';

const ROBOTS = { follow: false, index: false } as const;

export async function accountingMetadata(
    section: AccountingSection,
): Promise<Metadata> {
    const { t } = await serverText('accounting.labels.metadata');
    if (section === AccountingSection.Dashboard)
        return { robots: ROBOTS, title: t('index') };
    const navigation = await serverText('navigation');
    return {
        robots: ROBOTS,
        title: t('page', {
            page: navigation.t(accountingSectionPage(section).titleKey),
        }),
    };
}

export async function accountingRunMetadata(id: string): Promise<Metadata> {
    const { t } = await serverText('accounting.labels.metadata');
    return { robots: ROBOTS, title: t('run', { id: id.slice(0, 8) }) };
}
