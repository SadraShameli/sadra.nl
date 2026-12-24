import { NextIntlClientProvider } from 'next-intl';
import { type ReactNode } from 'react';

import { Locale } from '~/lib/i18n/Locale';
import { messagesIn } from '~/lib/i18n/messages';
import { sharedCatalog } from '~/lib/i18n/messageScope';
import {
    type ScopedNamespace,
    sectionErrorGroups,
} from '~/lib/i18n/sectionCatalog';
import { pickKeys } from '~/lib/utilities';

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
    const shared = sharedCatalog(messages);
    return (
        <NextIntlClientProvider
            locale={locale}
            messages={{
                ...shared,
                ...pickKeys(messages, namespaces),
                errors: {
                    ...shared.errors,
                    ...pickKeys(
                        messages.errors,
                        sectionErrorGroups(namespaces),
                    ),
                },
            }}
            onError={(error) => {
                throw error;
            }}
            timeZone="Europe/Amsterdam"
        >
            {children}
        </NextIntlClientProvider>
    );
}
