import { getRequestConfig } from 'next-intl/server';
import { locale as rootLocale } from 'next/root-params';

import { DEFAULT_LOCALE, isLocale, type Locale } from './Locale';
import { messagesIn } from './messages';

const requestConfig = getRequestConfig(async ({ locale }) => {
    const requested = locale ?? (await pageLocale());
    return { locale: requested, messages: messagesIn(requested) };
});

export default requestConfig;

async function pageLocale(): Promise<Locale> {
    const segment = await rootLocale();
    return isLocale(segment) ? segment : DEFAULT_LOCALE;
}
