import { type Metadata } from 'next';

import { LegalSection } from '~/app/[locale]/(app)/legal/_components/LegalSection';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { serverText } from '~/lib/i18n/serverText';
import { buildPublicPageMetadata } from '~/lib/site/metadata';
import { routes } from '~/lib/site/routes';
import { SITE_NAME } from '~/lib/site/siteName';

export async function generateMetadata(): Promise<Metadata> {
    const { format, t } = await serverText('site.terms');
    return buildPublicPageMetadata({
        canonical: routes.legal.terms,
        description: t('metaDescription', { site: SITE_NAME }),
        locale: format.locale,
        title: t('title'),
    });
}

export default async function TermsPage() {
    const { t } = await serverText('site.terms');
    return (
        <PageTransition>
            <article>
                <PageHeader className="not-prose" title={t('title')} />

                <LegalSection title={t('personalUse.title')}>
                    <p>{t('personalUse.body', { site: SITE_NAME })}</p>
                </LegalSection>

                <LegalSection title={t('sensorHub.title')}>
                    <p>{t('sensorHub.body')}</p>
                </LegalSection>

                <LegalSection title={t('disclaimer.title')}>
                    <p>{t('disclaimer.body')}</p>
                </LegalSection>

                <LegalSection title={t('acceptableUse.title')}>
                    <p>{t('acceptableUse.body')}</p>
                </LegalSection>
            </article>
        </PageTransition>
    );
}
