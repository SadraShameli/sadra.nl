import { defineRouting } from 'next-intl/routing';

import { DEFAULT_LOCALE, LOCALES } from './Locale';

export const routing = defineRouting({
    alternateLinks: false,
    defaultLocale: DEFAULT_LOCALE,
    localeCookie: { maxAge: 60 * 60 * 24 * 365 },
    localePrefix: 'as-needed',
    locales: LOCALES,
});
