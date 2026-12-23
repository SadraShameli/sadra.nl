import 'server-only';
import { getLocale, getTranslations } from 'next-intl/server';

import { errorTextIn } from './errorTextIn';
import { localeFormat } from './LocaleFormat';
import { type FullTextContext, type MessageNamespace } from './Translator';

export async function serverText<Namespace extends MessageNamespace>(
    namespace: Namespace,
): Promise<FullTextContext<Namespace>> {
    const locale = await getLocale();
    return {
        format: localeFormat(locale),
        t: await getTranslations({ locale, namespace }),
        writeError: errorTextIn(locale),
    };
}
