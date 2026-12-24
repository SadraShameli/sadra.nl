import { type Metadata } from 'next';

import { SiteChrome } from '~/app/[locale]/(app)/_components/SiteChrome';
import { ScopedMessages } from '~/components/ScopedMessages';
import { requireKnownLocale } from '~/lib/i18n/requireKnownLocale';

export const metadata: Metadata = {
    robots: { follow: true, index: false },
};

export default async function AuthLayout({
    children,
}: LayoutProps<'/[locale]'>) {
    await requireKnownLocale();
    return (
        <SiteChrome>
            <ScopedMessages namespaces={['auth']}>{children}</ScopedMessages>
        </SiteChrome>
    );
}
