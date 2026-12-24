import { getLocale } from 'next-intl/server';

import { redirect } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';

export default async function LiftingSettingsRedirect() {
    redirect({
        href: routes.lifting.settings,
        locale: await getLocale(),
    });
}
