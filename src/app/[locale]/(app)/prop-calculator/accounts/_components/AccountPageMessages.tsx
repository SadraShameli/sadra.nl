import { getMessages } from 'next-intl/server';
import { type ReactNode } from 'react';

import { MessagesScope } from '~/components/MessagesScope';
import { type Messages } from '~/lib/i18n/messages';
import { type ScopedNamespace, sectionCatalog } from '~/lib/i18n/messageScope';
import { pickKeys } from '~/lib/utilities';

export async function AccountPageMessages({
    children,
    namespaces = [],
    page,
}: {
    readonly children: ReactNode;
    readonly namespaces?: readonly ScopedNamespace[];
    readonly page: keyof Messages['propAccountPages'];
}) {
    const messages = await getMessages();
    return (
        <MessagesScope
            messages={{
                ...sectionCatalog(messages, namespaces),
                propAccountPages: pickKeys(messages.propAccountPages, [page]),
            }}
        >
            {children}
        </MessagesScope>
    );
}
