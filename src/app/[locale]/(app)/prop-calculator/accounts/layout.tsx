import { type Instant, type Metadata } from 'next';

import { RouteSubnavLayout } from '~/app/[locale]/(app)/_components/RouteSubnav';
import { ScopedMessages } from '~/components/ScopedMessages';
import { serverText } from '~/lib/i18n/serverText';

import { AccountsCacheProvider } from './_components/AccountsCacheProvider';
import { ACCOUNTS_NAV_ITEMS } from './_components/accountsNavItems';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('navigation.accounts');
    return {
        robots: { follow: false, index: false },
        title: t('title'),
    };
}

export const instant: Instant = true;

export default async function PropAccountsLayout({
    children,
}: LayoutProps<'/[locale]/prop-calculator/accounts'>) {
    const { t } = await serverText('navigation.accounts');
    return (
        <ScopedMessages
            namespaces={['propAccountDetail', 'propAccounts', 'propEngine']}
        >
            <RouteSubnavLayout
                ariaLabel={t('title')}
                className="app-prop-accounts__subnav"
                containerClassName="app-prop-accounts"
                items={ACCOUNTS_NAV_ITEMS}
            >
                <AccountsCacheProvider>{children}</AccountsCacheProvider>
            </RouteSubnavLayout>
        </ScopedMessages>
    );
}
