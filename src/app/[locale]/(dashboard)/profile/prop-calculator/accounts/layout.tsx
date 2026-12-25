import { type Instant, type Metadata } from 'next';

import { ScopedMessages } from '~/components/ScopedMessages';

import { AccountsCacheProvider } from './_components/AccountsCacheProvider';

export const metadata: Metadata = {
    robots: { follow: false, index: false },
};

export const instant: Instant = true;

export default function PropAccountsLayout({
    children,
}: LayoutProps<'/[locale]/profile/prop-calculator/accounts'>) {
    return (
        <ScopedMessages
            namespaces={['propAccountDetail', 'propAccounts', 'propEngine']}
        >
            <div className="app-prop-accounts">
                <AccountsCacheProvider>{children}</AccountsCacheProvider>
            </div>
        </ScopedMessages>
    );
}
