import { type Instant, type Metadata } from 'next';

import { RouteSubnavLayout } from '~/app/(app)/_components/RouteSubnav';

import { AccountsCacheProvider } from './_components/AccountsCacheProvider';
import { ACCOUNTS_NAV_ITEMS } from './_components/accountsNavItems';

export const metadata: Metadata = {
    robots: { follow: false, index: false },
    title: 'Prop accounts',
};

export const instant: Instant = true;

export default function PropAccountsLayout({
    children,
}: LayoutProps<'/prop-calculator/accounts'>) {
    return (
        <RouteSubnavLayout
            ariaLabel="Prop accounts"
            className="app-prop-accounts__subnav"
            containerClassName="app-prop-accounts"
            items={ACCOUNTS_NAV_ITEMS}
        >
            <AccountsCacheProvider>{children}</AccountsCacheProvider>
        </RouteSubnavLayout>
    );
}
