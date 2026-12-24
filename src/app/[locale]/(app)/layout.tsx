import AvatarImage from '~/assets/images/sadra-portrait.jpg';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { SmoothScroll } from '~/components/SmoothScroll';
import { requireKnownLocale } from '~/lib/i18n/requireKnownLocale';
import { serverText } from '~/lib/i18n/serverText';
import { type TextContext } from '~/lib/i18n/Translator';
import { siteContent } from '~/lib/site/content';
import { serializeJsonLd } from '~/lib/site/jsonLd';
import { SITE_NAME } from '~/lib/site/siteName';
import { getPublicSiteOrigin } from '~/lib/site/url';

import { MAIN_CONTENT_ID } from './_components/mainContent';
import ScrollToTop from './_components/ScrollToTop';
import { SiteChrome } from './_components/SiteChrome';

const siteOrigin = getPublicSiteOrigin();
const personId = `${siteOrigin}/#person`;

type IdentityText = TextContext<'site.identity'>;

export default async function AppLayout({
    children,
}: LayoutProps<'/[locale]'>) {
    await requireKnownLocale();
    const identity = await serverText('site.identity');
    const navigation = await serverText('navigation.page');
    return (
        <>
            <script
                dangerouslySetInnerHTML={{
                    __html: serializeJsonLd(identityJsonLd(identity)),
                }}
                type="application/ld+json"
            />
            <a className="skip-link" href={`#${MAIN_CONTENT_ID}`}>
                {navigation.t('skipToContent')}
            </a>
            <SmoothScroll>
                <NavigationBlockerProvider>
                    <SiteChrome>{children}</SiteChrome>
                </NavigationBlockerProvider>
                <ScrollToTop />
            </SmoothScroll>
        </>
    );
}

function identityJsonLd({ t }: IdentityText) {
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@id': personId,
                '@type': 'Person',
                description: t('description', {
                    name: siteContent.manifest.name,
                }),
                image: new URL(AvatarImage.src, siteOrigin).href,
                jobTitle: t('jobTitle'),
                name: siteContent.manifest.name,
                sameAs: siteContent.socialLinks.map((profile) => profile.url),
                url: siteOrigin,
            },
            {
                '@id': `${siteOrigin}/#website`,
                '@type': 'WebSite',
                alternateName: SITE_NAME,
                name: siteContent.manifest.name,
                publisher: { '@id': personId },
                url: siteOrigin,
            },
        ],
    };
}
