import { type Metadata } from 'next';

import { LegalDocument } from '~/app/[locale]/(app)/legal/_components/LegalDocument';
import { LegalSection } from '~/app/[locale]/(app)/legal/_components/LegalSection';
import { Deed } from '~/components/objects';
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
    const menu = await serverText('navigation.menu');
    return (
        <LegalDocument
            heading={{
                before: t('heading.before'),
                emphasis: t('heading.emphasis'),
            }}
            object={<Deed />}
            related={{
                href: routes.legal.privacy,
                label: menu.t('privacyPolicy'),
            }}
        >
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
        </LegalDocument>
    );
}
