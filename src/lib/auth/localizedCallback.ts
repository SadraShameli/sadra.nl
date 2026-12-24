import { type AppRoute } from '~/lib/i18n/AppRoute';
import { type Locale } from '~/lib/i18n/Locale';
import { splitLocale } from '~/lib/i18n/localePath';
import { callbackUrlSchema } from '~/lib/site/privateRoutes';

interface LocalizedCallback {
    readonly callbackUrl: AppRoute | undefined;
    readonly locale: Locale | null;
}

export function splitCallbackUrl(localizedUrl = ''): LocalizedCallback {
    const { locale, pathname } = splitLocale(localizedUrl);
    return { callbackUrl: callbackUrlSchema.safeParse(pathname).data, locale };
}
