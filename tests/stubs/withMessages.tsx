import { NextIntlClientProvider } from 'next-intl';
import { type ReactNode } from 'react';

import { MessagesScope } from '~/components/MessagesScope';
import { Locale } from '~/lib/i18n/Locale';
import { messagesIn } from '~/lib/i18n/messages';
import {
    type ScopedNamespace,
    sectionCatalog,
    sharedCatalog,
} from '~/lib/i18n/messageScope';

export function withEnglishMessages(children: ReactNode): ReactNode {
    return withMessages(Locale.English, children);
}

export function withMessages(locale: Locale, children: ReactNode): ReactNode {
    return (
        <NextIntlClientProvider
            locale={locale}
            messages={messagesIn(locale)}
            timeZone="Europe/Amsterdam"
        >
            {children}
        </NextIntlClientProvider>
    );
}

export function withPageMessages(
    locale: Locale,
    namespaces: readonly ScopedNamespace[],
    children: ReactNode,
): ReactNode {
    const messages = messagesIn(locale);
    return (
        <NextIntlClientProvider
            locale={locale}
            messages={sharedCatalog(messages)}
            onError={(error) => {
                throw error;
            }}
            timeZone="Europe/Amsterdam"
        >
            <MessagesScope messages={sectionCatalog(messages, namespaces)}>
                {children}
            </MessagesScope>
        </NextIntlClientProvider>
    );
}
