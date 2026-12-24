import { type Instant, type Metadata } from 'next';

import { RouteSubnavLayout } from '~/app/[locale]/(app)/_components/RouteSubnav';
import { ScopedMessages } from '~/components/ScopedMessages';

import { accountingMetadata } from './_components/accountingMetadata';
import {
    ACCOUNTING_NAV,
    AccountingSection,
} from './_components/AccountingSection';

export function generateMetadata(): Promise<Metadata> {
    return accountingMetadata(AccountingSection.Dashboard);
}

export const instant: Instant = true;

export default function AccountingLayout({
    children,
}: LayoutProps<'/[locale]/accounting'>) {
    return (
        <ScopedMessages namespaces={['accounting']}>
            <RouteSubnavLayout
                className="app-accounting__subnav"
                containerClassName="app-accounting"
                items={ACCOUNTING_NAV}
            >
                {children}
            </RouteSubnavLayout>
        </ScopedMessages>
    );
}
