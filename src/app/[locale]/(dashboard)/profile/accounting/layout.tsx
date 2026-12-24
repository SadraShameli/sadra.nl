import { type Instant, type Metadata } from 'next';

import { ScopedMessages } from '~/components/ScopedMessages';

import { accountingMetadata } from './_components/accountingMetadata';
import { AccountingSection } from './_components/AccountingSection';

export function generateMetadata(): Promise<Metadata> {
    return accountingMetadata(AccountingSection.Dashboard);
}

export const instant: Instant = true;

export default function AccountingLayout({
    children,
}: LayoutProps<'/[locale]/profile/accounting'>) {
    return (
        <ScopedMessages namespaces={['accounting']}>
            <div className="app-accounting">{children}</div>
        </ScopedMessages>
    );
}
