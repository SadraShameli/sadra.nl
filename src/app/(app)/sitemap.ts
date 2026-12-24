import { type MetadataRoute } from 'next';
import { cacheLife } from 'next/cache';

import { LOCALES } from '~/lib/i18n/Locale';
import { languageAlternates, localizedPath } from '~/lib/i18n/localePath';
import { indexableRoutes, routes } from '~/lib/site/routes';
import { getPublicSiteOrigin } from '~/lib/site/url';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    'use cache';
    cacheLife('days');
    const base = getPublicSiteOrigin();
    return indexableRoutes.flatMap((path) => {
        const languages = Object.fromEntries(
            Object.entries(languageAlternates(path)).map(
                ([language, alternate]) => [language, `${base}${alternate}`],
            ),
        );
        return LOCALES.map((locale) => ({
            alternates: { languages },
            changeFrequency: path === routes.home ? 'weekly' : 'monthly',
            priority: path === routes.home ? 1 : 0.7,
            url: `${base}${localizedPath(path, locale)}`,
        }));
    });
}
