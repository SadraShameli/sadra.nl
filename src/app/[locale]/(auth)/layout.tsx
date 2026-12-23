import { type Metadata } from 'next';

import { ScopedMessages } from '~/components/ScopedMessages';

export const metadata: Metadata = {
    robots: { follow: true, index: false },
};

export default function AuthLayout({ children }: LayoutProps<'/[locale]'>) {
    return <ScopedMessages namespaces={['auth']}>{children}</ScopedMessages>;
}
