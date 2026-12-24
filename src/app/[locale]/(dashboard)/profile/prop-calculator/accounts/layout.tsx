import { type Instant, type Metadata } from 'next';

import { ScopedMessages } from '~/components/ScopedMessages';
import { serverText } from '~/lib/i18n/serverText';

import { AccountsCacheProvider } from './_components/AccountsCacheProvider';

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('navigation.accounts');
    return {
        robots: { follow: false, index: false },
        title: t('title'),
    };
}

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
