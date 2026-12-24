import { type Metadata } from 'next';

import { SocialLinkButtons } from '~/app/[locale]/(app)/_components/SocialLinkButtons';
import { CapsulePage } from '~/components/CapsulePage';
import { PageTransition } from '~/components/PageTransition';
import { ScopedMessages } from '~/components/ScopedMessages';
import { serverText } from '~/lib/i18n/serverText';
import { siteContent } from '~/lib/site/content';
import { buildPublicPageMetadata } from '~/lib/site/metadata';
import { routes } from '~/lib/site/routes';

import { ContactCard } from './ContactCard';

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
                <ScopedMessages namespaces={['site']}>
                    <ContactCard />
                </ScopedMessages>
                <div className="contact-social">
                    <span>{t('social')}</span>
                    <SocialLinkButtons profiles={siteContent.socialLinks} />
                </div>
            </CapsulePage>
        </PageTransition>
    );
}
