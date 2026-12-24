import { type Locale } from './Locale';
import { explicitLocalePath, splitLocale } from './localePath';

export function languageSwitchUrl(
    { hash, pathname, search }: Pick<Location, 'hash' | 'pathname' | 'search'>,
    locale: Locale,
): string {
    return `${explicitLocalePath(splitLocale(pathname).pathname, locale)}${search}${hash}`;
}
