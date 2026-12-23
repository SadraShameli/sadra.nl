import type { Route } from 'next';
import type { ReactNode } from 'react';
import type * as ReactDomClient from 'react-dom/client';
import type * as ReactDomServer from 'react-dom/server';

import { vi } from 'vitest';

vi.mock('react-dom/client', async (importOriginal) => {
    const actual = await importOriginal<typeof ReactDomClient>();
    const { withEnglishMessages } = await import('./withMessages');
    return {
        ...actual,
        createRoot: (...input: Parameters<typeof actual.createRoot>) => {
            const root = actual.createRoot(...input);
            return {
                render: (node: Parameters<typeof root.render>[0]) =>
                    root.render(withEnglishMessages(node)),
                unmount: () => root.unmount(),
            };
        },
        hydrateRoot: (...input: Parameters<typeof actual.hydrateRoot>) => {
            const [container, node, options] = input;
            const root = actual.hydrateRoot(
                container,
                withEnglishMessages(node),
                options,
            );
            return {
                render: (next: Parameters<typeof root.render>[0]) =>
                    root.render(withEnglishMessages(next)),
                unmount: () => root.unmount(),
            };
        },
    };
});

vi.mock('react-dom/server', async (importOriginal) => {
    const actual = await importOriginal<typeof ReactDomServer>();
    const { withEnglishMessages } = await import('./withMessages');
    return {
        ...actual,
        renderToStaticMarkup: (
            node: Parameters<typeof actual.renderToStaticMarkup>[0],
        ) => actual.renderToStaticMarkup(withEnglishMessages(node)),
        renderToString: (node: Parameters<typeof actual.renderToString>[0]) =>
            actual.renderToString(withEnglishMessages(node)),
    };
});

vi.mock('~/lib/i18n/navigation', async () => {
    const { default: Link } = await import('next/link');
    const navigation = await import('next/navigation');
    return {
        getPathname: ({ href }: { href: string }) => href,
        Link,
        redirect: ({ href }: { href: Route }) => navigation.redirect(href),
        usePathname: () => navigation.usePathname(),
        useRouter: () => navigation.useRouter(),
    };
});

vi.mock('next-intl/server', async () => {
    const { Locale } = await import('~/lib/i18n/Locale');
    const { messagesIn } = await import('~/lib/i18n/messages');
    const { textIn } = await import('~/lib/i18n/textIn');
    type Namespace = Parameters<typeof textIn>[1];
    return {
        getLocale: () => Promise.resolve(Locale.English),
        getMessages: () => Promise.resolve(messagesIn(Locale.English)),
        getTranslations: (request: Namespace | { namespace: Namespace }) =>
            Promise.resolve(
                textIn(
                    Locale.English,
                    typeof request === 'object' ? request.namespace : request,
                ).t,
            ),
    };
});

vi.mock('~/components/ScopedMessages', () => ({
    ScopedMessages: ({ children }: { children: ReactNode }) => children,
}));
