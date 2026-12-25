import { type Instant } from 'next';

import { ScopedMessages } from '~/components/ScopedMessages';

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
