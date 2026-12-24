'use client';

import { useLocale, useMessages, useTranslations } from 'next-intl';
import { useMemo } from 'react';

import { errorTextTranslator, type TranslateErrorText } from './ErrorText';
import { type LocaleFormat, localeFormat } from './LocaleFormat';
import { type FullTextContext, type MessageNamespace } from './Translator';

export function useErrorText(): TranslateErrorText {
    const locale = useLocale();
    const messages = useMessages();
    return useMemo(
        () => errorTextTranslator(locale, messages),
        [locale, messages],
    );
}

export function useLocaleFormat(): LocaleFormat {
    return localeFormat(useLocale());
}

export function useText<Namespace extends MessageNamespace>(
    namespace: Namespace,
): FullTextContext<Namespace> {
    const format = useLocaleFormat();
    const t = useTranslations(namespace);
    const writeError = useErrorText();
    return useMemo(() => ({ format, t, writeError }), [format, t, writeError]);
}
