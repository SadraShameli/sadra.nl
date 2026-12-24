import { type NavigationKey } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';

const NAVIGATION = textIn(Locale.English, 'navigation');

export function navigationLabel(key: NavigationKey): string {
    return NAVIGATION.t(key);
}
