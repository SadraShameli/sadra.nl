'use client';

import { NextIntlClientProvider, useLocale, useMessages } from 'next-intl';
import { type ReactNode } from 'react';

import { type ScopedCatalog } from '~/lib/i18n/messageScope';

export function MessagesScope({
    children,
    messages,
}: {
    readonly children: ReactNode;
    readonly messages: ScopedCatalog;
}) {
    const inherited = useMessages();
    const locale = useLocale();
    return (
        <NextIntlClientProvider
            locale={locale}
            messages={{
                ...inherited,
                ...messages,
                errors: { ...inherited.errors, ...messages.errors },
            }}
        >
            {children}
        </NextIntlClientProvider>
    );
}
