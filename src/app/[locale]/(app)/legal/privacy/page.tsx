import { type Metadata } from 'next';
import { type ReactNode } from 'react';

import { LegalSection } from '~/app/[locale]/(app)/legal/_components/LegalSection';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { Link } from '~/lib/i18n/navigation';
import { serverText } from '~/lib/i18n/serverText';
import { buildPublicPageMetadata } from '~/lib/site/metadata';
import { routes } from '~/lib/site/routes';
import { SITE_NAME } from '~/lib/site/siteName';

const UPDATED_ON = '2026-05-20';

const COLLECTED = [
    'account',
    'session',
    'tradingJournal',
    'sensorHub',
    'analytics',
] as const;

export async function generateMetadata(): Promise<Metadata> {
    const { format, t } = await serverText('site.privacy');
    return buildPublicPageMetadata({
        canonical: routes.legal.privacy,
        description: t('metaDescription', { site: SITE_NAME }),
        locale: format.locale,
        title: t('title'),
    });
}

export default async function PrivacyPage() {
    const { format, t } = await serverText('site.privacy');
    return (
        <PageTransition>
            <article>
                <PageHeader
                    className="not-prose"
                    lead={t('updated', { date: format.date(UPDATED_ON) })}
                    title={t('title')}
                />

                <LegalSection title={t('collect.title')}>
                    <ul>
                        {COLLECTED.map((kind) => (
                            <li key={kind}>
                                {t.rich(`collect.${kind}`, { strong })}
                            </li>
                        ))}
                    </ul>
                </LegalSection>

                <LegalSection title={t('notCollected.title')}>
                    <p>{t('notCollected.body')}</p>
                </LegalSection>

                <LegalSection title={t('rights.title')}>
                    <p>{t('rights.body')}</p>
                </LegalSection>

                <LegalSection title={t('dataLocation.title')}>
                    <p>{t('dataLocation.body')}</p>
                </LegalSection>

                <LegalSection title={t('contact.title')}>
                    <p>{t.rich('contact.body', { link: contactLink })}</p>
                </LegalSection>
            </article>
        </PageTransition>
    );
}

function contactLink(chunks: ReactNode) {
    return <Link href={routes.contact}>{chunks}</Link>;
}

function strong(chunks: ReactNode) {
    return <strong>{chunks}</strong>;
}
