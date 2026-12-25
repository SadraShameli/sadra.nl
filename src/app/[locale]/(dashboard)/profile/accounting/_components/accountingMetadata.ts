import { type Metadata } from 'next';

import { serverText } from '~/lib/i18n/serverText';

import {
    type AccountingSection,
    accountingSectionPage,
} from './AccountingSection';

const ROBOTS = { follow: false, index: false } as const;

export async function accountingMetadata(
    section: AccountingSection,
): Promise<Metadata> {
    const { t } = await serverText('navigation');
    return {
        robots: ROBOTS,
        title: t(accountingSectionPage(section).titleKey),
    };
}

export async function accountingRunMetadata(
    createdAt: Date,
): Promise<Metadata> {
    const { format, t } = await serverText('accounting.runs.detail');
    return {
        robots: ROBOTS,
        title: t('name', { date: format.date(createdAt) }),
    };
}
