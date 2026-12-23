import { type Locale } from './Locale';

export class UnnamedLocaleError extends Error {
    constructor(locale: Locale) {
        super(`Intl has no language name for "${locale}"`);
        this.name = 'UnnamedLocaleError';
    }
}

export function localeName(locale: Locale): string {
    const name = new Intl.DisplayNames([locale], { type: 'language' }).of(
        locale,
    );
    if (name === undefined) throw new UnnamedLocaleError(locale);
    return name;
}
