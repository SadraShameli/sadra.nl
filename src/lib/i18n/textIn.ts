import { createTranslator } from 'use-intl/core';

import { errorTextTranslator } from './ErrorText';
import { type Locale } from './Locale';
import { localeFormat } from './LocaleFormat';
import { type Messages, messagesIn } from './messages';
import { type FullTextContext, type MessageNamespace } from './Translator';

export function textIn<Namespace extends MessageNamespace>(
    locale: Locale,
    namespace: Namespace,
): FullTextContext<Namespace> {
    const messages = messagesIn(locale);
    return {
        format: localeFormat(locale),
        t: createTranslator<Messages, Namespace>({
            locale,
            messages,
            namespace,
        }),
        writeError: errorTextTranslator(locale, messages),
    };
}
