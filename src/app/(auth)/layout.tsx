import { type Metadata } from 'next';

import { SiteChrome } from '~/app/(app)/_components/SiteChrome';

export const metadata: Metadata = {
    robots: { follow: true, index: false },
};

export default function AuthLayout({ children }: LayoutProps<'/'>) {
    return <SiteChrome>{children}</SiteChrome>;
}
