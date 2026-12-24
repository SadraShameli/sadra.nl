'use client';

import { NextIntlClientProvider, useLocale, useMessages } from 'next-intl';
import { type ReactNode, use } from 'react';

import {
    type ScopedNamespace,
    sectionCatalog,
} from '~/lib/i18n/sectionCatalog';

export function ScopedMessages({
    children,
    namespaces,
}: {
    readonly children: ReactNode;
    readonly namespaces: readonly ScopedNamespace[];
}) {
    const inherited = useMessages();
    const locale = useLocale();
    const section = use(sectionCatalog(locale, namespaces));
    return (
        <NextIntlClientProvider
            locale={locale}
            messages={{
                ...inherited,
                ...section,
                errors: { ...inherited.errors, ...section.errors },
            }}
        >
            {children}
        </NextIntlClientProvider>
    );
}
