import { type Locale } from './Locale';
import { splitLocale } from './localePath';

export function languageSwitchUrl(
    { hash, pathname, search }: Pick<Location, 'hash' | 'pathname' | 'search'>,
    locale: Locale,
): string {
    const page = splitLocale(pathname).pathname;
    return `/${locale}${page === '/' ? '' : page}${search}${hash}`;
}
