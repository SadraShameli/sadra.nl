import { type Metadata } from 'next';

import { type AppRoute } from '~/lib/i18n/AppRoute';
import { Locale } from '~/lib/i18n/Locale';
import { languageAlternates, localizedPath } from '~/lib/i18n/localePath';

import { BRAND_CARD_ALT, BRAND_CARD_SIZE } from './brandImage';
import { siteContent } from './content';

const OPEN_GRAPH_LOCALES: Readonly<Record<Locale, string>> = {
    [Locale.Dutch]: 'nl_NL',
    [Locale.English]: 'en_US',
};

interface PublicPageMetadataProperties {
    readonly absoluteTitle?: boolean;
    readonly canonical: AppRoute;
    readonly description: string;
    readonly locale: Locale;
    readonly title: string;
}

export function buildPublicPageMetadata({
    absoluteTitle = false,
    canonical,
    description,
    locale,
    title,
}: PublicPageMetadataProperties): Metadata {
    const shareTitle = absoluteTitle
        ? title
        : `${title} · ${siteContent.metaTitle}`;
    const image = {
        ...BRAND_CARD_SIZE,
        alt: BRAND_CARD_ALT,
        url: '/opengraph-image',
    };

    return {
        alternates: {
            canonical: localizedPath(canonical, locale),
            languages: languageAlternates(canonical),
        },
        description,
        openGraph: {
            description,
            images: [image],
            locale: OPEN_GRAPH_LOCALES[locale],
            siteName: siteContent.manifest.name,
            title: shareTitle,
            type: 'website',
            url: localizedPath(canonical, locale),
        },
        robots: { follow: true, index: true },
        title: absoluteTitle ? { absolute: title } : title,
        twitter: {
            card: 'summary_large_image',
            description,
            images: [image],
            title: shareTitle,
        },
    };
}
