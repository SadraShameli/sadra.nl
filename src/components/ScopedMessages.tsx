import { getMessages } from 'next-intl/server';
import { type ReactNode } from 'react';

import { type ScopedNamespace, sectionCatalog } from '~/lib/i18n/messageScope';

import { MessagesScope } from './MessagesScope';

export async function ScopedMessages({
    children,
    namespaces,
}: {
    readonly children: ReactNode;
    readonly namespaces: readonly ScopedNamespace[];
}) {
    return (
        <MessagesScope
            messages={sectionCatalog(await getMessages(), namespaces)}
        >
            {children}
        </MessagesScope>
    );
}
