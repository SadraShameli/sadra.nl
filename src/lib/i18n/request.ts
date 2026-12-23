import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locale as rootLocale } from 'next/root-params';

import { type Locale } from './Locale';
import { messagesIn } from './messages';
import { routing } from './routing';

const requestConfig = getRequestConfig(async ({ locale }) => {
    const requested = locale ?? (await pageLocale());
    return { locale: requested, messages: messagesIn(requested) };
});

export default requestConfig;

async function pageLocale(): Promise<Locale> {
    const segment = await rootLocale();
    return hasLocale(routing.locales, segment) ? segment : notFound();
}
