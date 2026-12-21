import { type Instant } from 'next';

import { RouteSubnavLayout } from '~/app/(app)/_components/RouteSubnav';

import { ACCOUNTING_NAV } from './_components/AccountingSection';

export const metadata = {
    robots: { follow: false, index: false },
    title: 'Accounting Importer',
};

export const instant: Instant = true;

export default function AccountingLayout({
    children,
}: LayoutProps<'/accounting'>) {
    return (
        <RouteSubnavLayout
            className="app-accounting__subnav"
            containerClassName="app-accounting"
            items={ACCOUNTING_NAV}
        >
            {children}
        </RouteSubnavLayout>
    );
}
