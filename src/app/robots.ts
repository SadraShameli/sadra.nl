import { type MetadataRoute } from 'next';

import { LOCALES } from '~/lib/i18n/Locale';
import { localizedPath } from '~/lib/i18n/localePath';
import { disallowedCrawlPaths, PUBLIC_PREFIXES } from '~/lib/site/routes';
import { getPublicSiteOrigin } from '~/lib/site/url';

export default function robots(): MetadataRoute.Robots {
    const base = getPublicSiteOrigin();
    return {
        host: base,
        rules: [
            {
                allow: ['/', ...inEveryLocale(PUBLIC_PREFIXES)],
                disallow: inEveryLocale(disallowedCrawlPaths),
                userAgent: '*',
            },
        ],
        sitemap: `${base}/sitemap.xml`,
    };
}

function inEveryLocale(paths: readonly string[]): string[] {
    return LOCALES.flatMap((locale) =>
        paths.map((path) => localizedPath(path, locale)),
    );
}
