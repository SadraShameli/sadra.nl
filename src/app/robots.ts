import { type MetadataRoute } from 'next';

import { LOCALES } from '~/lib/i18n/Locale';
import { localizedPath } from '~/lib/i18n/localePath';
import { disallowedCrawlPaths } from '~/lib/site/routes';
import { getPublicSiteOrigin } from '~/lib/site/url';

export default function robots(): MetadataRoute.Robots {
    const base = getPublicSiteOrigin();
    return {
        host: base,
        rules: [
            {
                allow: '/',
                disallow: LOCALES.flatMap((locale) =>
                    disallowedCrawlPaths.map((path) =>
                        localizedPath(path, locale),
                    ),
                ),
                userAgent: '*',
            },
        ],
        sitemap: `${base}/sitemap.xml`,
    };
}
