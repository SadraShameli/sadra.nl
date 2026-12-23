import { type Metadata } from 'next';

import { SiteChrome } from '~/app/[locale]/(app)/_components/SiteChrome';
import { ScopedMessages } from '~/components/ScopedMessages';

export const metadata: Metadata = {
    robots: { follow: true, index: false },
};

export default function AuthLayout({ children }: LayoutProps<'/[locale]'>) {
    return (
        <SiteChrome>
            <ScopedMessages namespaces={['auth']}>{children}</ScopedMessages>
        </SiteChrome>
    );
}
