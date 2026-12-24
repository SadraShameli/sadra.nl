import { type Metadata } from 'next';

import { SocialLinkButtons } from '~/app/(app)/_components/SocialLinkButtons';
import { CapsulePage } from '~/components/CapsulePage';
import { PageTransition } from '~/components/PageTransition';
import { siteContent } from '~/lib/site/content';
import { buildPublicPageMetadata } from '~/lib/site/metadata';
import { routes } from '~/lib/site/routes';

import { ContactCard } from './ContactCard';

export const metadata: Metadata = buildPublicPageMetadata({
    canonical: routes.contact,
    description: `Contact ${siteContent.manifest.name} about trading, trading tools, development projects or a collaboration.`,
    title: 'Contact',
});

export const ensureStatic = 'prefetch';

export default function ContactPage() {
    return (
        <PageTransition>
            <CapsulePage>
                <ContactCard />
                <div className="contact-social">
                    <span>Or find me on</span>
                    <SocialLinkButtons />
                </div>
            </CapsulePage>
        </PageTransition>
    );
}
