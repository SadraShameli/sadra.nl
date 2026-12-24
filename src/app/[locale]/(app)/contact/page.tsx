import { type Metadata } from 'next';

import { CapsulePage } from '~/components/CapsulePage';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { ScopedMessages } from '~/components/ScopedMessages';
import { Card } from '~/components/ui/card';
import { serverText } from '~/lib/i18n/serverText';
import { siteContent } from '~/lib/site/content';
import { buildPublicPageMetadata } from '~/lib/site/metadata';
import { routes } from '~/lib/site/routes';

import { ContactForm } from './ContactForm';

export async function generateMetadata(): Promise<Metadata> {
    const { format, t } = await serverText('site.contact');
    return buildPublicPageMetadata({
        canonical: routes.contact,
        description: t('metaDescription', { name: siteContent.manifest.name }),
        locale: format.locale,
        title: t('metaTitle'),
    });
}

export const ensureStatic = 'prefetch';

export default async function ContactPage() {
    const { t } = await serverText('site.contact');
    return (
        <PageTransition>
            <CapsulePage>
                <PageHeader
                    eyebrow={t('eyebrow')}
                    lead={t('lead')}
                    title={t('title')}
                />
                <Card className="p-6">
                    <ScopedMessages namespaces={['site']}>
                        <ContactForm />
                    </ScopedMessages>
                </Card>
            </CapsulePage>
        </PageTransition>
    );
}
