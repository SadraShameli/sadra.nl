import { NextIntlClientProvider } from 'next-intl';
import { type ReactNode } from 'react';

import { Locale } from '~/lib/i18n/Locale';
import { messagesIn } from '~/lib/i18n/messages';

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
